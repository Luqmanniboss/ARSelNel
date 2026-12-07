/**
 * ARSelNel Phase 3.5 — Centralized KSSM Form 1 Science (DLP) Glossary
 * Single source of truth for British English scientific & platform terminology.
 */
(function (global) {
  'use strict';

  const KSSM_DLP_GLOSSARY = {
    version: '3.5.0',
    standard: 'KSSM Science Form 1 (DLP — British English)',
    chapters: [
      { id: 'ch1', ms: 'Bab 1: Pengenalan kepada Penyiasatan Saintifik', en: 'Chapter 1: Introduction to Scientific Investigation' },
      { id: 'ch2', ms: 'Bab 2: Sel sebagai Unit Asas Hidupan', en: 'Chapter 2: Cell as the Basic Unit of Life' }
    ],
    terms: [
      { id: 'animal_cell', ms: 'Sel Haiwan', en: 'Animal Cell' },
      { id: 'plant_cell', ms: 'Sel Tumbuhan', en: 'Plant Cell' },
      { id: 'nucleus', ms: 'Nukleus', en: 'Nucleus' },
      { id: 'cell_membrane', ms: 'Membran Sel', en: 'Cell Membrane' },
      { id: 'cytoplasm', ms: 'Sitoplasma', en: 'Cytoplasm' },
      { id: 'mitochondrion', ms: 'Mitokondrion', en: 'Mitochondrion' },
      { id: 'mitochondria', ms: 'Mitokondria', en: 'Mitochondria' },
      { id: 'chloroplast', ms: 'Kloroplas', en: 'Chloroplast' },
      { id: 'cell_wall', ms: 'Dinding Sel', en: 'Cell Wall' },
      { id: 'vacuole', ms: 'Vakuol', en: 'Vacuole' },
      { id: 'nucleolus', ms: 'Nukleolus', en: 'Nucleolus' },
      { id: 'ribosome', ms: 'Ribosom', en: 'Ribosome' },
      { id: 'golgi_apparatus', ms: 'Jasad Golgi', en: 'Golgi Apparatus' },
      { id: 'endoplasmic_reticulum', ms: 'Retikulum Endoplasma', en: 'Endoplasmic Reticulum' },
      { id: 'lysosome', ms: 'Lisosom', en: 'Lysosome' },
      { id: 'centriole', ms: 'Sentriol', en: 'Centriole' },
      { id: 'cell', ms: 'Sel', en: 'Cell' },
      { id: 'tissue', ms: 'Tisu', en: 'Tissue' },
      { id: 'organ', ms: 'Organ', en: 'Organ' },
      { id: 'system', ms: 'Sistem', en: 'System' },
      { id: 'organism', ms: 'Organisma', en: 'Organism' },
      { id: 'unicellular_organism', ms: 'Organisma Unisel', en: 'Unicellular Organism' },
      { id: 'multicellular_organism', ms: 'Organisma Multisel', en: 'Multicellular Organism' },
      { id: 'photosynthesis', ms: 'Fotosintesis', en: 'Photosynthesis' },
      { id: 'cellular_respiration', ms: 'Respirasi Sel', en: 'Cellular Respiration' },
      { id: 'explore_organelle', ms: 'Teroka Organel', en: 'Explore Organelle' },
      { id: 'submit_answer', ms: 'Hantar Jawapan', en: 'Submit Answer' },
      { id: 'resume_progress', ms: 'Sambung Kemajuan', en: 'Resume Progress' },
      { id: 'restart', ms: 'Mulakan Semula', en: 'Restart' },
      { id: 'cell_core_room', ms: 'Bilik Teras Sel', en: 'Cell Core Room' },
      { id: 'cell_core_crystal', ms: 'Kristal Teras Sel', en: 'Cell Core Crystal' },
      { id: 'virtual_3d_lab', ms: 'Makmal Eksplorasi 3D Maya', en: 'Virtual 3D Exploration Lab' }
    ]
  };

  global.ARSELNEL_KSSM_GLOSSARY = KSSM_DLP_GLOSSARY;
})(typeof window !== 'undefined' ? window : this);
