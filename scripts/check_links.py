"""Vérifie les liens du dépôt.

Usage :
    python scripts/check_links.py            # vérification hors ligne
    python scripts/check_links.py --online   # teste aussi les adresses externes
    python scripts/check_links.py --strict   # échoue s'il reste des TODO_URL

Contrôles :
1. Fichiers HTML et Markdown : chaque lien relatif (href, src, [texte](lien))
   pointe vers un fichier existant, et chaque ancre #id existe dans la page cible HTML.
2. Attributs data-lien : chaque clé existe dans js/config.js.
   Attributs data-terme (bulles du glossaire) : chaque clé a sa définition, id « def-<clé> »,
   dans la même page.
3. js/config.js : liste les adresses encore à compléter (TODO_URL).
4. Avec --online : chaque adresse externe répond (requête HEAD, puis GET si refusée).
   Un site qui refuse les robots (HTTP 403 ou 429) est signalé « à vérifier à la main »,
   sans compter comme une erreur.

Code de sortie : 0 si tout va bien, 1 sinon. Bibliothèque standard uniquement ; si
certifi est installé (.venv, voir requirements.txt), ses racines TLS remplacent celles
du système, parfois incomplètes sous Windows. La vérification TLS reste toujours active.
"""

from __future__ import annotations

import argparse
import os
import re
import ssl
import sys
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

from config_liens import RACINE, TODO, forcer_sortie_utf8, lire_liens, resoudre

try:
    import certifi
except ImportError:
    certifi = None

# .claude et rules-ref : configuration locale de l'intervenant, non publiée (voir .gitignore).
DOSSIERS_IGNORES = {".git", ".venv", "venv", "node_modules", "__pycache__", ".claude", "rules-ref"}
FICHIERS_IGNORES = {"CLAUDE.md"}
SCHEMAS_EXTERNES = ("http://", "https://")
SCHEMAS_IGNORES = ("mailto:", "tel:", "data:", "javascript:")
DELAI_RESEAU_S = 10
PREFIXE_DEFINITION = "def-"  # même préfixe que js/bulles.js
PREMIER_CODE_ERREUR_HTTP = 400
CODES_ANTI_ROBOTS = {403, 429}  # le site refuse les robots : la page existe peut-être
OK, A_LA_MAIN, KO = "OK ", "?? ", "KO "

_LIEN_MD_RE = re.compile(r"(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)|!\[[^\]]*\]\(([^)\s]+)\)")
_BLOC_CODE_MD_RE = re.compile(r"```.*?```|`[^`\n]*`", re.DOTALL)


@dataclass
class PageHtml:
    """Liens, ancres et clés data-lien relevés dans une page HTML."""

    liens: list[str] = field(default_factory=list)
    ids: set[str] = field(default_factory=set)
    cles_config: list[str] = field(default_factory=list)
    cles_termes: list[str] = field(default_factory=list)


class _Analyseur(HTMLParser):
    """Relève href/src, id, data-lien et data-terme d'une page HTML."""

    def __init__(self) -> None:
        super().__init__()
        self.page = PageHtml()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        """Mémorise les attributs utiles de chaque balise ouvrante."""
        valeurs = {nom: valeur for nom, valeur in attrs if valeur is not None}
        for nom in ("href", "src"):
            if nom in valeurs:
                self.page.liens.append(valeurs[nom])
        if "id" in valeurs:
            self.page.ids.add(valeurs["id"])
        if "data-lien" in valeurs:
            self.page.cles_config.append(valeurs["data-lien"])
        if "data-terme" in valeurs:
            self.page.cles_termes.append(valeurs["data-terme"])


def analyser_html(chemin: Path) -> PageHtml:
    """Analyse une page HTML."""
    analyseur = _Analyseur()
    analyseur.feed(chemin.read_text(encoding="utf-8"))
    return analyseur.page


def liens_markdown(chemin: Path) -> list[str]:
    """Liens d'un fichier Markdown, hors blocs de code."""
    texte = _BLOC_CODE_MD_RE.sub("", chemin.read_text(encoding="utf-8"))
    return [m.group(1) or m.group(2) for m in _LIEN_MD_RE.finditer(texte)]


def fichiers_a_verifier() -> list[Path]:
    """Tous les .html et .md du dépôt, hors dossiers ignorés."""
    fichiers = []
    for chemin in sorted(RACINE.rglob("*")):
        if any(partie in DOSSIERS_IGNORES for partie in chemin.relative_to(RACINE).parts):
            continue
        if chemin.name in FICHIERS_IGNORES:
            continue
        if chemin.suffix in {".html", ".md"} and chemin.is_file():
            fichiers.append(chemin)
    return fichiers


def casse_exacte(chemin: Path) -> bool:
    """Vrai si chaque élément de chemin, sous RACINE, existe avec cette casse exacte.

    Windows ignore la casse, GitHub Pages non : Image.PNG vers image.png passe ici
    mais casse en ligne. On compare donc au vrai nom lu dans chaque dossier.
    Faux pour un chemin hors de RACINE.
    """
    if chemin != RACINE and RACINE not in chemin.parents:
        return False
    dossier = RACINE
    for partie in chemin.relative_to(RACINE).parts:
        if not dossier.is_dir() or partie not in {enfant.name for enfant in dossier.iterdir()}:
            return False
        dossier = dossier / partie
    return True


def verifier_lien_local(source: Path, lien: str, cache_html: dict[Path, PageHtml]) -> str | None:
    """Retourne un message d'erreur si le lien relatif est cassé, sinon None."""
    morceaux = urlsplit(lien)
    # normpath et non resolve : resolve redonne le vrai nom sous Windows et masquerait une casse fausse.
    cible = source if not morceaux.path else Path(os.path.normpath(source.parent / unquote(morceaux.path)))
    if morceaux.path.endswith("/") or cible.is_dir():
        cible = cible / "index.html" if (cible / "index.html").exists() else cible / "README.md"
    if not cible.exists():
        return f"fichier introuvable : {lien}"
    reelle = cible.resolve()  # suit les liens symboliques pour le contrôle « hors du dépôt »
    if RACINE not in reelle.parents and reelle != RACINE:
        return f"lien hors du dépôt : {lien}"
    if not casse_exacte(cible):
        return f"majuscules/minuscules différentes du vrai nom (GitHub Pages les distingue) : {lien}"
    ancre = morceaux.fragment
    if ancre and cible.suffix == ".html":
        page = cache_html.setdefault(cible, analyser_html(cible))
        if ancre not in page.ids and not ancre.isdigit():
            return f"ancre #{ancre} absente de {cible.relative_to(RACINE)}"
    return None


def contexte_tls() -> ssl.SSLContext:
    """Contexte TLS vérifié : racines de certifi si installé, sinon celles du système."""
    if certifi is None:
        return ssl.create_default_context()
    return ssl.create_default_context(cafile=certifi.where())


def tester_url(url: str, contexte: ssl.SSLContext) -> tuple[str, str]:
    """Teste une adresse externe : (OK | A_LA_MAIN | KO, message éventuel)."""
    entetes = {"User-Agent": "check-links/1.0 (verification de liens)"}
    for methode in ("HEAD", "GET"):
        requete = urllib.request.Request(url, method=methode, headers=entetes)
        try:
            with urllib.request.urlopen(requete, timeout=DELAI_RESEAU_S, context=contexte) as reponse:
                if reponse.status < PREMIER_CODE_ERREUR_HTTP:
                    return OK, ""
        except urllib.error.HTTPError as erreur:
            if methode == "GET":
                if erreur.code in CODES_ANTI_ROBOTS:
                    return A_LA_MAIN, f"HTTP {erreur.code}, le site refuse les robots : à vérifier à la main"
                return KO, f"HTTP {erreur.code}"
        except OSError as erreur:  # couvre URLError (réseau, TLS) et TimeoutError
            return KO, f"injoignable ({erreur})"
    return KO, "réponse inattendue"


def tester_externes(externes: set[str]) -> list[str]:
    """Contrôle 4 : affiche l'état de chaque adresse et retourne les erreurs (KO seulement)."""
    contexte = contexte_tls()
    erreurs: list[str] = []
    a_verifier_main: list[str] = []
    for url in sorted(externes):
        etat, message = tester_url(url, contexte)
        print(f"  {etat} {url}" + (f" — {message}" if message else ""))
        if etat == KO:
            erreurs.append(f"adresse externe : {url} — {message}")
        elif etat == A_LA_MAIN:
            a_verifier_main.append(url)
    if a_verifier_main:
        print(f"\nÀ vérifier à la main dans un navigateur ({len(a_verifier_main)}) :")
        for url in a_verifier_main:
            print(f"  - {url}")
    return erreurs


def erreurs_cles_html(relatif: Path, page: PageHtml, cles_connues: set[str]) -> list[str]:
    """Contrôle 2 : clés data-lien inconnues de config.js et termes sans définition dans la page."""
    erreurs = [
        f"{relatif} : clé data-lien inconnue dans js/config.js : {cle}"
        for cle in page.cles_config
        if cle not in cles_connues
    ]
    erreurs.extend(
        f"{relatif} : terme sans définition (id {PREFIXE_DEFINITION}{cle} absent) : {cle}"
        for cle in page.cles_termes
        if PREFIXE_DEFINITION + cle not in page.ids
    )
    return erreurs


def verifier_fichiers(cles_connues: set[str], externes: set[str]) -> list[str]:
    """Contrôles 1 et 2 ; remplit externes avec les adresses http(s) rencontrées."""
    erreurs: list[str] = []
    cache_html: dict[Path, PageHtml] = {}
    for fichier in fichiers_a_verifier():
        relatif = fichier.relative_to(RACINE)
        if fichier.suffix == ".html":
            page = cache_html.setdefault(fichier.resolve(), analyser_html(fichier))
            liens = page.liens
            erreurs.extend(erreurs_cles_html(relatif, page, cles_connues))
        else:
            liens = liens_markdown(fichier)
        erreurs.extend(f"{relatif} : {message}" for message in erreurs_liens(fichier, liens, externes, cache_html))
    return erreurs


def erreurs_liens(fichier: Path, liens: list[str], externes: set[str], cache_html: dict[Path, PageHtml]) -> list[str]:
    """Contrôle 1 pour un fichier : liens locaux cassés ; les adresses http(s) vont dans externes."""
    erreurs = []
    for lien in liens:
        if lien.startswith(SCHEMAS_EXTERNES):
            externes.add(lien)
        elif lien not in {"", "#"} and not lien.startswith(SCHEMAS_IGNORES):
            message = verifier_lien_local(fichier.resolve(), lien, cache_html)
            if message:
                erreurs.append(message)
    return erreurs


def main(argv: list[str] | None = None) -> int:
    """Point d'entrée de la vérification."""
    forcer_sortie_utf8()
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--online", action="store_true", help="tester aussi les adresses externes")
    parser.add_argument("--strict", action="store_true", help="échouer s'il reste des TODO_URL")
    args = parser.parse_args(argv)

    try:
        liens_config = lire_liens()
    except ValueError as erreur:
        print(f"js/config.js illisible : {erreur}", file=sys.stderr)
        return 1
    externes: set[str] = set()
    erreurs = verifier_fichiers(set(liens_config), externes)

    a_completer = [cle for cle, lien in liens_config.items() if lien.url == TODO]
    for cle in liens_config:
        url = resoudre(cle, liens_config)
        if url:
            externes.add(url)

    if args.online:
        erreurs.extend(tester_externes(externes))
    else:
        print(f"{len(externes)} adresses externes non testées (ajouter --online pour les tester).")

    if a_completer:
        print(f"À compléter dans js/config.js (TODO_URL) : {', '.join(a_completer)}")
        if args.strict:
            erreurs.append(f"{len(a_completer)} adresse(s) TODO_URL restante(s)")

    if erreurs:
        print(f"\n{len(erreurs)} problème(s) :")
        for erreur in erreurs:
            print(f"  - {erreur}")
        return 1
    print(f"\nTous les liens locaux sont valides ({len(fichiers_a_verifier())} fichiers vérifiés).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
