#!/usr/bin/env python3
"""Génère les 20 scènes de l'accueil (5 habillages de saison × 4 moments) : voir saisons.py.
   Usage (depuis la racine du dépôt) : python3 -I scripts/feu-scene/make-scenes.py"""
import os, runpy
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'saisons.py'), run_name='__main__')
