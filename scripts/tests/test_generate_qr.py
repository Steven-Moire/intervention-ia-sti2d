"""Tests de generate_qr.py (sans générer de vrai QR code)."""

from __future__ import annotations

import contextlib
import io
import unittest
from pathlib import Path
from unittest import mock

import generate_qr
from config_liens import TODO, Lien

from tests.outils import AvecDossierTemporaire, contenu, flux_ascii


def faux_qr(url: str, destination: Path) -> None:
    """Remplace ecrire_qr : écrit l'adresse au lieu d'un QR code."""
    destination.write_text(url, encoding="utf-8")


LIENS = {
    "site": Lien(cle="site", label="Le site", url="https://exemple.org/", base=None, chemin=None),
    "plus-tard": Lien(cle="plus-tard", label="À venir <bientôt>", url=TODO, base=None, chemin=None),
}


class QrOrphelins(AvecDossierTemporaire):
    """qr_orphelins : SVG dont la clé a disparu de config.js."""

    def test_liste_seulement_les_svg_sans_cle(self) -> None:
        for nom in ("site.svg", "retiree.svg", "autre-retiree.svg", "notes.txt"):
            (self.dossier / nom).write_text("", encoding="utf-8")
        orphelins = generate_qr.qr_orphelins(self.dossier, {"site"})
        self.assertEqual([chemin.name for chemin in orphelins], ["autre-retiree.svg", "retiree.svg"])

    def test_dossier_absent(self) -> None:
        self.assertEqual(generate_qr.qr_orphelins(self.dossier / "absent", {"site"}), [])


class Main(AvecDossierTemporaire):
    """main : génération, orphelins signalés sans suppression, erreurs."""

    def setUp(self) -> None:
        super().setUp()
        self.dossier_qr = self.dossier / "assets" / "qr"
        for cible, valeur in (
            ("RACINE", self.dossier),
            ("DOSSIER_QR", self.dossier_qr),
            ("lire_liens", mock.Mock(return_value=LIENS)),
            ("ecrire_qr", faux_qr),
        ):
            patch = mock.patch.object(generate_qr, cible, valeur)
            patch.start()
            self.addCleanup(patch.stop)
        # qrcode présent ou non sur la machine : les tests n'en dépendent pas (ecrire_qr est remplacé).
        qrcode_present = mock.patch("importlib.util.find_spec", return_value=object())
        qrcode_present.start()
        self.addCleanup(qrcode_present.stop)

    def lancer(self) -> tuple[int, str]:
        """Lance main et retourne (code, sortie standard)."""
        sortie = io.StringIO()
        with contextlib.redirect_stdout(sortie), contextlib.redirect_stderr(io.StringIO()):
            code = generate_qr.main()
        return code, sortie.getvalue()

    def test_ecrit_un_svg_par_cle(self) -> None:
        code, sortie = self.lancer()
        self.assertEqual(code, 0)
        self.assertIn("2 fichiers écrits dans assets/qr", sortie)
        self.assertEqual((self.dossier_qr / "site.svg").read_text(encoding="utf-8"), "https://exemple.org/")
        cadre = (self.dossier_qr / "plus-tard.svg").read_text(encoding="utf-8")
        self.assertIn("À venir &lt;bientôt&gt;", cadre)

    def test_orphelin_signale_et_conserve(self) -> None:
        self.dossier_qr.mkdir(parents=True)
        orphelin = self.dossier_qr / "ancienne-cle.svg"
        orphelin.write_text("", encoding="utf-8")
        code, sortie = self.lancer()
        self.assertEqual(code, 0)
        self.assertIn("ancienne-cle.svg", sortie)
        self.assertTrue(orphelin.exists(), "un SVG orphelin ne doit jamais être supprimé sans validation")

    def test_qrcode_absent_message_utf8_sur_stderr(self) -> None:
        erreurs = flux_ascii()
        with (
            mock.patch("importlib.util.find_spec", return_value=None),
            mock.patch("sys.stderr", erreurs),
            contextlib.redirect_stdout(io.StringIO()),
        ):
            code = generate_qr.main()
        self.assertEqual(code, 1)
        self.assertIn("bibliothèque qrcode", contenu(erreurs))

    def test_config_illisible(self) -> None:
        erreurs = io.StringIO()
        generate_qr.lire_liens.side_effect = ValueError("entrée « x » mal formée")
        with contextlib.redirect_stderr(erreurs), contextlib.redirect_stdout(io.StringIO()):
            code = generate_qr.main()
        self.assertEqual(code, 1)
        self.assertIn("entrée « x » mal formée", erreurs.getvalue())


if __name__ == "__main__":
    unittest.main()
