"""Lecture de js/config.js, partagée par generate_qr.py et check_links.py.

Le fichier config.js est volontairement écrit dans un format simple
(une entrée par bloc, clés entre guillemets doubles) pour pouvoir être lu
ici sans dépendance JavaScript.
"""

from __future__ import annotations

import io
import re
import sys
from dataclasses import dataclass
from pathlib import Path

TODO = "TODO_URL"
RACINE = Path(__file__).resolve().parent.parent
CONFIG_JS = RACINE / "js" / "config.js"

_BLOC_LIENS_RE = re.compile(r"window\.LIENS\s*=\s*\{(?P<corps>.*)\};", re.DOTALL)
# Champs : chaînes entre guillemets (accolades permises dedans) ou tout caractère hors accolade et guillemet.
_ENTREE_RE = re.compile(r'"(?P<cle>[a-z0-9-]+)"\s*:\s*\{(?P<champs>(?:"[^"]*"|[^{}"])*)\}')
# Toute ouverture « "clé": { », reconnue ou non : sert à signaler les entrées mal formées.
_OUVERTURE_RE = re.compile(r'"(?P<cle>[^"\n]*)"\s*:\s*\{')
_CHAMP_RE = re.compile(r'(?P<nom>[a-z]+)\s*:\s*"(?P<valeur>[^"]*)"')


@dataclass(frozen=True)
class Lien:
    """Une entrée de window.LIENS."""

    cle: str
    label: str
    url: str | None
    base: str | None
    chemin: str | None


def lire_liens(chemin_config: Path = CONFIG_JS) -> dict[str, Lien]:
    """Retourne les entrées de window.LIENS, indexées par clé.

    Lève ValueError, avec la liste des problèmes, si window.LIENS est absent, vide,
    ou si une entrée est mal formée : plutôt échouer que l'ignorer en silence.
    """
    texte = chemin_config.read_text(encoding="utf-8")
    bloc = _BLOC_LIENS_RE.search(texte)
    if bloc is None:
        raise ValueError(f"window.LIENS introuvable dans {chemin_config}")
    corps = bloc.group("corps")
    entrees = list(_ENTREE_RE.finditer(corps))
    liens = {entree.group("cle"): _lien(entree) for entree in entrees}
    problemes = _ouvertures_non_reconnues(corps, entrees) + _adresses_invalides(liens)
    if not liens and not problemes:
        problemes.append("aucune entrée dans window.LIENS")
    if problemes:
        raise ValueError(f"{chemin_config} : " + " ; ".join(problemes))
    return liens


def _lien(entree: re.Match[str]) -> Lien:
    """Construit un Lien à partir d'une entrée reconnue par _ENTREE_RE."""
    champs = {m.group("nom"): m.group("valeur") for m in _CHAMP_RE.finditer(entree.group("champs"))}
    cle = entree.group("cle")
    return Lien(
        cle=cle,
        label=champs.get("label", cle),
        url=champs.get("url"),
        base=champs.get("base"),
        chemin=champs.get("chemin"),
    )


def _ouvertures_non_reconnues(corps: str, entrees: list[re.Match[str]]) -> list[str]:
    """Ouvertures « "clé": { » qui ne débutent aucune entrée reconnue (clé invalide, accolade non fermée…)."""
    debuts = {entree.start() for entree in entrees}
    problemes = []
    for ouverture in _OUVERTURE_RE.finditer(corps):
        position = ouverture.start()
        dans_une_entree = any(entree.start() < position < entree.end() for entree in entrees)
        if position not in debuts and not dans_une_entree:
            problemes.append(f"entrée « {ouverture.group('cle')} » non reconnue (clé en a-z0-9-, accolade fermée ?)")
    return problemes


def _adresses_invalides(liens: dict[str, Lien]) -> list[str]:
    """Entrées sans url ni base + chemin, ou dont la base n'existe pas."""
    problemes = []
    for cle, lien in liens.items():
        if lien.url is None and not (lien.base and lien.chemin):
            problemes.append(f"entrée « {cle} » sans url ni base + chemin")
        elif lien.url is None and lien.base not in liens:
            problemes.append(f"entrée « {cle} » : base « {lien.base} » absente de window.LIENS")
    return problemes


def forcer_sortie_utf8() -> None:
    """Accents lisibles sur stdout et stderr quand la sortie passe par un tube (Git Bash, redirection) sous Windows."""
    for flux in (sys.stdout, sys.stderr):
        if isinstance(flux, io.TextIOWrapper):
            flux.reconfigure(encoding="utf-8")


def resoudre(cle: str, liens: dict[str, Lien]) -> str | None:
    """Adresse finale d'une clé, ou None si elle reste à compléter (TODO_URL)."""
    lien = liens.get(cle)
    if lien is None:
        return None
    if lien.url is not None:
        return None if lien.url == TODO else lien.url
    if lien.base and lien.chemin:
        base = resoudre(lien.base, liens)
        if base is None:
            return None
        return base.rstrip("/") + "/" + lien.chemin.lstrip("/")
    return None
