"""Tests de check_links.py."""

from __future__ import annotations

import contextlib
import io
import unittest
import urllib.error
from pathlib import Path
from unittest import mock

import check_links

from tests.outils import AvecDossierTemporaire, contenu, flux_ascii

# Windows (et macOS par défaut) : Photo.PNG désigne le même fichier que photo.png.
INSENSIBLE_A_LA_CASSE = Path(__file__.upper()).exists() and Path(__file__.lower()).exists()


class VerifierLienLocal(AvecDossierTemporaire):
    """verifier_lien_local : fichiers, dossiers, ancres et casse exacte."""

    def setUp(self) -> None:
        super().setUp()
        (self.dossier / "images").mkdir()
        (self.dossier / "images" / "photo.png").write_bytes(b"")
        (self.dossier / "sous").mkdir()
        (self.dossier / "sous" / "README.md").write_text("", encoding="utf-8")
        (self.dossier / "page.html").write_text('<p id="haut">x</p>', encoding="utf-8")
        self.source = self.dossier / "index.md"
        self.source.write_text("", encoding="utf-8")
        patch = mock.patch.object(check_links, "RACINE", self.dossier)
        patch.start()
        self.addCleanup(patch.stop)

    def verifier(self, lien: str) -> str | None:
        """Vérifie un lien écrit dans index.md."""
        return check_links.verifier_lien_local(self.source, lien, {})

    def test_lien_valide(self) -> None:
        self.assertIsNone(self.verifier("images/photo.png"))

    def test_lien_avec_point_point(self) -> None:
        self.assertIsNone(self.verifier("sous/../images/photo.png"))

    def test_fichier_introuvable(self) -> None:
        self.assertIn("introuvable", self.verifier("images/absente.png"))

    def test_casse_exacte_vrai_nom(self) -> None:
        self.assertTrue(check_links.casse_exacte(self.dossier / "images" / "photo.png"))
        self.assertTrue(check_links.casse_exacte(self.dossier))

    def test_casse_exacte_fichier_mal_ecrit(self) -> None:
        self.assertFalse(check_links.casse_exacte(self.dossier / "images" / "Photo.PNG"))

    def test_casse_exacte_dossier_mal_ecrit(self) -> None:
        self.assertFalse(check_links.casse_exacte(self.dossier / "Images" / "photo.png"))

    def test_casse_exacte_hors_depot(self) -> None:
        self.assertFalse(check_links.casse_exacte(self.dossier.parent))

    @unittest.skipUnless(INSENSIBLE_A_LA_CASSE, "système de fichiers sensible à la casse")
    def test_lien_casse_fichier_refuse(self) -> None:
        # Windows trouve le fichier, GitHub Pages non : le lien doit être refusé.
        self.assertIn("majuscules/minuscules", self.verifier("images/Photo.PNG"))

    @unittest.skipUnless(INSENSIBLE_A_LA_CASSE, "système de fichiers sensible à la casse")
    def test_lien_casse_dossier_refuse(self) -> None:
        self.assertIn("majuscules/minuscules", self.verifier("Images/photo.png"))
        self.assertIn("majuscules/minuscules", self.verifier("Sous/"))

    def test_lien_casse_refuse_partout(self) -> None:
        self.assertIsNotNone(self.verifier("images/Photo.PNG"))

    def test_dossier_avec_readme(self) -> None:
        self.assertIsNone(self.verifier("sous/"))

    def test_dossier_sans_index_ni_readme(self) -> None:
        (self.dossier / "vide").mkdir()
        self.assertIn("introuvable", self.verifier("vide/"))

    def test_lien_vers_la_racine(self) -> None:
        (self.dossier / "README.md").write_text("", encoding="utf-8")
        self.assertIsNone(self.verifier("./"))

    def test_lien_hors_depot(self) -> None:
        voisin = self.dossier.parent / (self.dossier.name + "-voisin.txt")
        voisin.write_text("", encoding="utf-8")
        self.addCleanup(voisin.unlink)
        self.assertIn("hors du dépôt", self.verifier("../" + voisin.name))

    def test_ancre_presente(self) -> None:
        self.assertIsNone(self.verifier("page.html#haut"))

    def test_ancre_absente(self) -> None:
        self.assertIn("ancre #bas", self.verifier("page.html#bas"))


class Analyse(AvecDossierTemporaire):
    """analyser_html et liens_markdown."""

    def test_analyser_html(self) -> None:
        chemin = self.dossier / "page.html"
        chemin.write_text(
            '<a href="a.html" id="x" data-lien="site">a</a><img src="b.png">'
            '<button data-terme="neurone">n</button><dt id="def-neurone">n</dt>',
            encoding="utf-8",
        )
        page = check_links.analyser_html(chemin)
        self.assertEqual(page.liens, ["a.html", "b.png"])
        self.assertEqual(page.ids, {"x", "def-neurone"})
        self.assertEqual(page.cles_config, ["site"])
        self.assertEqual(page.cles_termes, ["neurone"])

    def test_liens_markdown_hors_blocs_de_code(self) -> None:
        chemin = self.dossier / "doc.md"
        chemin.write_text(
            '[un](a.md) ![image](b.png) [titre](c.md "titre")\n`[non](d.md)`\n```\n[non](e.md)\n```\n',
            encoding="utf-8",
        )
        self.assertEqual(check_links.liens_markdown(chemin), ["a.md", "b.png", "c.md"])


class VerifierFichiers(AvecDossierTemporaire):
    """verifier_fichiers : clés data-lien, termes, liens locaux et adresses externes."""

    def test_releve_erreurs_et_adresses(self) -> None:
        (self.dossier / "page.html").write_text(
            '<a data-lien="site" href="https://exemple.org/">a</a><a data-lien="inconnue">b</a>'
            '<button data-terme="neurone">n</button><button data-terme="absent">x</button>'
            '<dt id="def-neurone">n</dt><a href="absente.html">c</a><a href="#">d</a>',
            encoding="utf-8",
        )
        (self.dossier / "doc.md").write_text(
            "[ok](page.html) [cassé](manque.md) [mail](mailto:a@b.c)", encoding="utf-8"
        )
        externes: set[str] = set()
        with mock.patch.object(check_links, "RACINE", self.dossier):
            erreurs = check_links.verifier_fichiers({"site"}, externes)
        self.assertEqual(externes, {"https://exemple.org/"})
        self.assertEqual(
            erreurs,
            [
                "doc.md : fichier introuvable : manque.md",
                "page.html : clé data-lien inconnue dans js/config.js : inconnue",
                "page.html : terme sans définition (id def-absent absent) : absent",
                "page.html : fichier introuvable : absente.html",
            ],
        )


class TesterUrl(unittest.TestCase):
    """tester_url : interprétation des réponses (réseau simulé)."""

    URL = "https://exemple.org/"

    def erreur_http(self, code: int) -> urllib.error.HTTPError:
        """Erreur HTTP simulée."""
        return urllib.error.HTTPError(self.URL, code, "erreur", None, None)

    def appeler(self, effet: object) -> tuple[str, str]:
        """Appelle tester_url avec urlopen remplacé."""
        with mock.patch("urllib.request.urlopen", side_effect=effet):
            return check_links.tester_url(self.URL, mock.Mock())

    def test_reponse_ok(self) -> None:
        reponse = mock.MagicMock()
        reponse.__enter__.return_value.status = 200
        with mock.patch("urllib.request.urlopen", return_value=reponse):
            self.assertEqual(check_links.tester_url(self.URL, mock.Mock()), (check_links.OK, ""))

    def test_anti_robots(self) -> None:
        etat, _ = self.appeler([self.erreur_http(405), self.erreur_http(403)])
        self.assertEqual(etat, check_links.A_LA_MAIN)

    def test_page_absente(self) -> None:
        self.assertEqual(self.appeler([self.erreur_http(404), self.erreur_http(404)]), (check_links.KO, "HTTP 404"))

    def test_injoignable(self) -> None:
        etat, message = self.appeler(urllib.error.URLError("pas de réseau"))
        self.assertEqual(etat, check_links.KO)
        self.assertIn("injoignable", message)


class Main(unittest.TestCase):
    """main : config.js illisible et sortie d'erreur."""

    def test_config_illisible_signalee_sur_stderr_en_utf8(self) -> None:
        erreurs = flux_ascii()
        with (
            mock.patch.object(check_links, "lire_liens", side_effect=ValueError("entrée « x » mal formée")),
            mock.patch("sys.stderr", erreurs),
            contextlib.redirect_stdout(io.StringIO()),
        ):
            code = check_links.main([])
        self.assertEqual(code, 1)
        self.assertIn("entrée « x » mal formée", contenu(erreurs))


if __name__ == "__main__":
    unittest.main()
