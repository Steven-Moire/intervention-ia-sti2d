"""Aides partagées par les tests."""

from __future__ import annotations

import io
import tempfile
import unittest
from pathlib import Path


class AvecDossierTemporaire(unittest.TestCase):
    """Fournit self.dossier, un dossier temporaire vidé après chaque test."""

    def setUp(self) -> None:
        """Crée le dossier temporaire."""
        temporaire = tempfile.TemporaryDirectory()
        self.addCleanup(temporaire.cleanup)
        self.dossier = Path(temporaire.name).resolve()


def flux_ascii() -> io.TextIOWrapper:
    """Sortie texte qui ne sait pas écrire d'accents, comme un tube mal configuré sous Windows."""
    return io.TextIOWrapper(io.BytesIO(), encoding="ascii")


def contenu(flux: io.TextIOWrapper) -> str:
    """Texte écrit dans un flux créé par flux_ascii, relu en UTF-8."""
    flux.flush()
    return flux.buffer.getvalue().decode("utf-8")
