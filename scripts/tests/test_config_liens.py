"""Tests de config_liens.py : lecture de js/config.js."""

from __future__ import annotations

import io
import unittest
from unittest import mock

import config_liens
from config_liens import TODO, lire_liens, resoudre

from tests.outils import AvecDossierTemporaire

ENTREES_VALIDES = """
  "site": {
    label: "Le site",
    url: "https://exemple.org/site/",
    credit: ""
  },
  "quiz": {
    label: "Le quiz",
    base: "site",
    chemin: "activites/quiz.html",
    credit: ""
  },
  "plus-tard": {
    label: "À venir",
    url: "TODO_URL",
    credit: ""
  }
"""


class LireLiens(AvecDossierTemporaire):
    """lire_liens : entrées reconnues et entrées mal formées."""

    def ecrire_config(self, corps: str) -> object:
        """Écrit un config.js dont window.LIENS contient corps."""
        chemin = self.dossier / "config.js"
        chemin.write_text(f'window.INTERVENTION = {{ role: "x" }};\n\nwindow.LIENS = {{{corps}}};\n', encoding="utf-8")
        return chemin

    def test_lit_les_entrees_valides(self) -> None:
        liens = lire_liens(self.ecrire_config(ENTREES_VALIDES))
        self.assertEqual(list(liens), ["site", "quiz", "plus-tard"])
        self.assertEqual(liens["site"].url, "https://exemple.org/site/")
        self.assertEqual(liens["quiz"].base, "site")
        self.assertEqual(liens["plus-tard"].label, "À venir")

    def test_accolade_dans_un_label(self) -> None:
        corps = '\n  "site": {\n    label: "Ensemble {a, b}",\n    url: "https://exemple.org/"\n  }\n'
        liens = lire_liens(self.ecrire_config(corps))
        self.assertEqual(liens["site"].label, "Ensemble {a, b}")
        self.assertEqual(liens["site"].url, "https://exemple.org/")

    def test_window_liens_absent(self) -> None:
        chemin = self.dossier / "config.js"
        chemin.write_text("window.AUTRE = {};\n", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "window.LIENS"):
            lire_liens(chemin)

    def test_aucune_entree(self) -> None:
        with self.assertRaisesRegex(ValueError, "aucune entrée"):
            lire_liens(self.ecrire_config("\n"))

    def test_cle_non_reconnue_signalee(self) -> None:
        corps = ENTREES_VALIDES + ',\n  "Mauvaise_Cle": {\n    label: "x",\n    url: "https://exemple.org/"\n  }\n'
        with self.assertRaisesRegex(ValueError, "Mauvaise_Cle"):
            lire_liens(self.ecrire_config(corps))

    def test_accolade_non_fermee_signalee(self) -> None:
        corps = '\n  "casse": {\n    label: "x",\n    url: "https://exemple.org/",\n' + ENTREES_VALIDES
        with self.assertRaisesRegex(ValueError, "casse"):
            lire_liens(self.ecrire_config(corps))

    def test_entree_sans_adresse_signalee(self) -> None:
        corps = ENTREES_VALIDES + ',\n  "vide": {\n    label: "x",\n    ulr: "https://faute.org/"\n  }\n'
        with self.assertRaisesRegex(ValueError, "vide"):
            lire_liens(self.ecrire_config(corps))

    def test_base_inconnue_signalee(self) -> None:
        corps = ENTREES_VALIDES + ',\n  "orphelin": {\n    label: "x",\n    base: "absent",\n    chemin: "a"\n  }\n'
        with self.assertRaisesRegex(ValueError, "absent"):
            lire_liens(self.ecrire_config(corps))

    def test_vrai_config_du_depot(self) -> None:
        liens = lire_liens()
        self.assertIn("site", liens)
        self.assertIsNotNone(resoudre("site", liens))


class Resoudre(AvecDossierTemporaire):
    """resoudre : adresses directes, calculées et à compléter."""

    def setUp(self) -> None:
        super().setUp()
        chemin = self.dossier / "config.js"
        chemin.write_text(f"window.LIENS = {{{ENTREES_VALIDES}}};\n", encoding="utf-8")
        self.liens = lire_liens(chemin)

    def test_adresse_directe(self) -> None:
        self.assertEqual(resoudre("site", self.liens), "https://exemple.org/site/")

    def test_adresse_calculee(self) -> None:
        self.assertEqual(resoudre("quiz", self.liens), "https://exemple.org/site/activites/quiz.html")

    def test_todo_url(self) -> None:
        self.assertEqual(self.liens["plus-tard"].url, TODO)
        self.assertIsNone(resoudre("plus-tard", self.liens))

    def test_cle_inconnue(self) -> None:
        self.assertIsNone(resoudre("inconnue", self.liens))


class ForcerSortieUtf8(unittest.TestCase):
    """forcer_sortie_utf8 : stdout et stderr passent en UTF-8."""

    def test_stdout_et_stderr(self) -> None:
        sortie = io.TextIOWrapper(io.BytesIO(), encoding="cp1252")
        erreurs = io.TextIOWrapper(io.BytesIO(), encoding="cp1252")
        with mock.patch("sys.stdout", sortie), mock.patch("sys.stderr", erreurs):
            config_liens.forcer_sortie_utf8()
        self.assertEqual(sortie.encoding, "utf-8")
        self.assertEqual(erreurs.encoding, "utf-8")

    def test_flux_non_texte_ignore(self) -> None:
        with mock.patch("sys.stdout", io.StringIO()), mock.patch("sys.stderr", io.StringIO()):
            config_liens.forcer_sortie_utf8()


if __name__ == "__main__":
    unittest.main()
