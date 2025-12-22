import jsPDF from 'jspdf';

export const pdfExport = {
  // ========== EXPORT UTILISATEUR ==========
  exportUser: async (user, fileName = `Fiche_Utilisateur_${user.id || 'unknown'}.pdf`) => {
    try {
      // Vérifier les données
      if (!user) {
        throw new Error('Aucun utilisateur fourni');
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      // Fonctions utilitaires pour gérer les valeurs nulles
      const safeText = (text, defaultValue = 'Non renseigné') => {
        if (text === null || text === undefined || text === '') {
          return defaultValue;
        }
        return text.toString();
      };

      const safeDate = (date, defaultValue = 'Non renseignée') => {
        if (!date) return defaultValue;
        try {
          return new Date(date).toLocaleDateString('fr-FR');
        } catch {
          return defaultValue;
        }
      };

      const safeNumber = (num, suffix = '') => {
        if (num === null || num === undefined || isNaN(num)) {
          return `0 ${suffix}`;
        }
        return `${Number(num).toLocaleString('fr-FR')} ${suffix}`;
      };

      // Couleurs de la charte graphique
      const colors = {
        primary: [41, 128, 185],
        secondary: [52, 152, 219],
        success: [46, 204, 113],
        warning: [241, 196, 15],
        danger: [231, 76, 60],
        dark: [44, 62, 80],
        light: [236, 240, 241]
      };

      // Variables pour le positionnement
      let yPos = 20;
      const margin = 20;
      const contentWidth = 170;

      // === EN-TÊTE ===
      pdf.setFillColor(...colors.primary);
      pdf.rect(0, 0, 210, 45, 'F');
      
      // Titre
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(22);
      pdf.setFont('helvetica', 'bold');
      pdf.text('FICHE UTILISATEUR', 105, 20, { align: 'center' });
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Système de Gestion Fiscale', 105, 28, { align: 'center' });
      
      // Référence et date
      pdf.setFontSize(9);
      pdf.text(`Réf: USER-${user.id.substring(0, 8).toUpperCase()}`, margin, 15);
      
      const dateStr = new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      pdf.text(`Généré le: ${dateStr}`, 210 - margin, 15, { align: 'right' });

      yPos = 55;

      // === PHOTO ET NOM ===
      // Cercle photo
      pdf.setFillColor(...colors.secondary);
      pdf.circle(30, yPos, 18, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      const firstName = safeText(user.firstName, '');
      const lastName = safeText(user.lastName, '');
      const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'U';
      pdf.text(initials, 30, yPos + 5, { align: 'center' });

      // Nom et informations principales
      pdf.setTextColor(...colors.dark);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${firstName} ${lastName}`, 60, yPos);
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Tél: ${safeText(user.phoneNumber)}`, 60, yPos + 8);
      
      // Badge de statut NIF
      const statusConfig = {
        'VALIDATED': { color: colors.success, text: 'VALIDÉ' },
        'PENDING': { color: colors.warning, text: 'EN ATTENTE' },
        'REJECTED': { color: colors.danger, text: 'REJETÉ' },
        'SUSPENDED': { color: colors.dark, text: 'SUSPENDU' }
      };
      
      const status = statusConfig[user.nifStatus] || { color: colors.dark, text: 'INCONNU' };
      pdf.setFillColor(...status.color);
      pdf.roundedRect(60, yPos + 15, 35, 8, 4, 4, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.text(status.text, 77.5, yPos + 20, { align: 'center' });

      yPos += 35;

      // === SECTION: INFORMATIONS DE BASE ===
      pdf.setTextColor(...colors.primary);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('INFORMATIONS DE BASE', margin, yPos);
      
      // Ligne décorative
      pdf.setDrawColor(...colors.primary);
      pdf.line(margin, yPos + 2, margin + 60, yPos + 2);
      
      yPos += 10;

      // Informations de base
      const baseInfo = [
        { label: 'Rôle', value: safeText(user.role) },
        { label: 'Type d\'activité', value: safeText(user.activityType) },
        { label: 'Statut', value: user.isActive ? 'Actif' : 'Inactif' },
        { label: 'NIF', value: safeText(user.nifNumber, 'En attente') },
        { label: 'Date attribution NIF', value: safeDate(user.nifAttributionDate) },
        { label: 'Dernière activité', value: safeDate(user.lastActivityAt, 'Jamais') }
      ];

      pdf.setFontSize(10);
      pdf.setTextColor(...colors.dark);
      
      baseInfo.forEach((info, index) => {
        const rowY = yPos + (index * 7);
        
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${info.label}:`, margin, rowY);
        
        pdf.setFont('helvetica', 'normal');
        pdf.text(info.value, margin + 50, rowY);
      });

      yPos += (baseInfo.length * 7) + 15;

      // === SECTION: ZONE ===
      if (user.zone) {
        pdf.setTextColor(...colors.primary);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('ZONE D\'AFFECTATION', margin, yPos);
        pdf.line(margin, yPos + 2, margin + 65, yPos + 2);
        
        yPos += 10;

        const zoneInfo = [
          { label: 'Zone', value: safeText(user.zone.name) },
          { label: 'Code', value: safeText(user.zone.code) },
          { label: 'Région', value: safeText(user.zone.region) }
        ];

        zoneInfo.forEach((info, index) => {
          const rowY = yPos + (index * 7);
          
          pdf.setFont('helvetica', 'bold');
          pdf.text(`${info.label}:`, margin, rowY);
          
          pdf.setFont('helvetica', 'normal');
          pdf.text(info.value, margin + 40, rowY);
        });

        yPos += (zoneInfo.length * 7) + 15;
      }

      // === SECTION: HISTORIQUE ===
      const hasHistory = user.rejectionReason || user.suspensionReason;
      if (hasHistory) {
        pdf.setTextColor(...colors.primary);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('HISTORIQUE', margin, yPos);
        pdf.line(margin, yPos + 2, margin + 40, yPos + 2);
        
        yPos += 10;

        if (user.rejectionReason) {
          pdf.setFillColor(255, 245, 245);
          pdf.roundedRect(margin, yPos, contentWidth, 25, 5, 5, 'F');
          pdf.setDrawColor(255, 200, 200);
          pdf.roundedRect(margin, yPos, contentWidth, 25, 5, 5, 'D');
          
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(...colors.danger);
          pdf.text('🚫 RAISON DU REJET', margin + 10, yPos + 10);
          
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(100, 100, 100);
          const reason = safeText(user.rejectionReason);
          const reasonLines = pdf.splitTextToSize(reason, contentWidth - 20);
          pdf.text(reasonLines, margin + 10, yPos + 17);
          
          yPos += 35;
        }

        if (user.suspensionReason) {
          pdf.setFillColor(255, 253, 231);
          pdf.roundedRect(margin, yPos, contentWidth, 25, 5, 5, 'F');
          pdf.setDrawColor(255, 235, 179);
          pdf.roundedRect(margin, yPos, contentWidth, 25, 5, 5, 'D');
          
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(194, 124, 14);
          pdf.text('⚠️ SUSPENSION', margin + 10, yPos + 10);
          
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(100, 100, 100);
          const suspension = safeText(user.suspensionReason);
          const suspensionLines = pdf.splitTextToSize(suspension, contentWidth - 20);
          pdf.text(suspensionLines, margin + 10, yPos + 17);
        }
      }

      // === PIED DE PAGE ===
      const totalPages = pdf.internal.getNumberOfPages();
      
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        
        // Ligne de séparation
        pdf.setDrawColor(220, 220, 220);
        pdf.line(margin, 277, 210 - margin, 277);
        
        // Informations de page
        pdf.setFontSize(9);
        pdf.setTextColor(150, 150, 150);
        pdf.text(`Page ${i} sur ${totalPages}`, 105, 283, { align: 'center' });
        
        // Confidentialité
        pdf.setFontSize(8);
        pdf.text('Document administratif', 105, 288, { align: 'center' });
      }

      // Sauvegarde
      pdf.save(fileName);
      return { success: true, fileName };

    } catch (error) {
      console.error('Erreur export utilisateur:', error);
      throw error;
    }
  },

  // ========== EXPORT DÉCLARATION ==========
  exportDeclaration: async (declaration, fileName = `Declaration_${declaration.id || 'unknown'}.pdf`) => {
    try {
      if (!declaration) {
        throw new Error('Aucune déclaration fournie');
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      // Fonctions utilitaires
      const safeText = (text, defaultValue = 'Non renseigné') => {
        if (text === null || text === undefined || text === '') {
          return defaultValue;
        }
        return text.toString();
      };

      const safeDate = (date, defaultValue = 'Non renseignée') => {
        if (!date) return defaultValue;
        try {
          return new Date(date).toLocaleDateString('fr-FR');
        } catch {
          return defaultValue;
        }
      };

      const safeNumber = (num) => {
        if (num === null || num === undefined || isNaN(num)) {
          return 0;
        }
        return Number(num);
      };

      // Couleurs pour déclarations
      const colors = {
        primary: [155, 89, 182],
        secondary: [142, 68, 173],
        success: [46, 204, 113],
        warning: [241, 196, 15],
        danger: [231, 76, 60],
        dark: [44, 62, 80]
      };

      let yPos = 20;
      const margin = 20;
      const contentWidth = 170;

      // === EN-TÊTE ===
      pdf.setFillColor(...colors.primary);
      pdf.rect(0, 0, 210, 50, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.text('DÉCLARATION FISCALE', 105, 25, { align: 'center' });
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Formulaire Officiel de Déclaration', 105, 33, { align: 'center' });
      
      // Numéro
      const declId = declaration.id.substring(0, 8).toUpperCase();
      pdf.setFontSize(10);
      pdf.text(`N°: DEC-${declId}`, margin, 18);
      
      const dateStr = new Date().toLocaleDateString('fr-FR');
      pdf.text(`Édité le: ${dateStr}`, 210 - margin, 18, { align: 'right' });

      yPos = 60;

      // === EN-TÊTE AVEC STATUT ===
      pdf.setTextColor(...colors.dark);
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text('DÉCLARATION DE REVENUS', margin, yPos);
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Période: ${safeText(declaration.period)}`, margin, yPos + 8);
      
      // Badge de statut
      const statusConfig = {
        'PENDING': { color: colors.warning, text: 'EN ATTENTE' },
        'VALIDATED': { color: colors.success, text: 'VALIDÉ' },
        'REJECTED': { color: colors.danger, text: 'REJETÉ' },
        'PARTIALLY_PAID': { color: [52, 152, 219], text: 'PARTIEL' },
        'PAID': { color: colors.success, text: 'PAYÉ' }
      };
      
      const status = statusConfig[declaration.status] || { color: colors.dark, text: declaration.status || 'INCONNU' };
      pdf.setFillColor(...status.color);
      pdf.roundedRect(140, yPos - 5, 50, 20, 5, 5, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text(status.text, 165, yPos + 5, { align: 'center' });

      yPos += 25;

      // === INFORMATIONS GÉNÉRALES ===
      pdf.setFillColor(250, 250, 250);
      pdf.roundedRect(margin, yPos, contentWidth, 50, 5, 5, 'F');
      pdf.setDrawColor(220, 220, 220);
      pdf.roundedRect(margin, yPos, contentWidth, 50, 5, 5, 'D');
      
      pdf.setTextColor(...colors.primary);
      pdf.setFontSize(13);
      pdf.setFont('helvetica', 'bold');
      pdf.text('INFORMATIONS', margin + 10, yPos + 10);
      
      pdf.setFontSize(10);
      pdf.setTextColor(...colors.dark);
      
      const infoLines = [
        `Montant déclaré: ${safeNumber(declaration.amount).toLocaleString()} FCFA`,
        `Taxe: ${safeNumber(declaration.taxAmount).toLocaleString()} FCFA`,
        `Montant payé: ${safeNumber(declaration.paidAmount).toLocaleString()} FCFA`,
        `Reste à payer: ${safeNumber(declaration.remainingAmount).toLocaleString()} FCFA`,
        `Type d'activité: ${safeText(declaration.activityType)}`,
        `NIF: ${safeText(declaration.nifNumber)}`
      ];
      
      infoLines.forEach((info, index) => {
        pdf.text(info, margin + 10, yPos + 20 + (index * 7));
      });
      
      yPos += 60;

      // === INFORMATIONS DÉCLARANT ===
      if (declaration.user) {
        pdf.setTextColor(...colors.primary);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('DÉCLARANT', margin, yPos);
        pdf.line(margin, yPos + 2, margin + 40, yPos + 2);
        
        yPos += 10;

        const user = declaration.user;
        const userInfo = [
          `Nom: ${safeText(user.firstName)} ${safeText(user.lastName)}`,
          `Téléphone: ${safeText(user.phoneNumber)}`,
          `NIF: ${safeText(user.nifNumber, 'En attente')}`
        ];

        if (user.zone) {
          userInfo.push(`Zone: ${safeText(user.zone.name)}`);
        }

        userInfo.forEach((info, index) => {
          const rowY = yPos + (index * 7);
          
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(...colors.dark);
          pdf.text(info, margin, rowY);
        });

        yPos += (userInfo.length * 7) + 15;
      }

      // === DESCRIPTION ===
      if (declaration.description) {
        pdf.setTextColor(...colors.primary);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('DESCRIPTION', margin, yPos);
        pdf.line(margin, yPos + 2, margin + 45, yPos + 2);
        
        yPos += 10;

        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        const descLines = pdf.splitTextToSize(safeText(declaration.description), contentWidth);
        pdf.text(descLines, margin, yPos);
        
        yPos += (descLines.length * 5) + 15;
      }

      // === NOTES INTERNES ===
      if (declaration.internalNotes) {
        pdf.setFillColor(255, 253, 231);
        pdf.roundedRect(margin, yPos, contentWidth, 30, 5, 5, 'F');
        pdf.setDrawColor(255, 235, 179);
        pdf.roundedRect(margin, yPos, contentWidth, 30, 5, 5, 'D');
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(194, 124, 14);
        pdf.text('💡 NOTES INTERNES', margin + 10, yPos + 10);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        const notes = safeText(declaration.internalNotes);
        const notesLines = pdf.splitTextToSize(notes, contentWidth - 20);
        pdf.text(notesLines, margin + 10, yPos + 17);
      }

      // === PIED DE PAGE ===
      const totalPages = pdf.internal.getNumberOfPages();
      
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        
        pdf.setDrawColor(220, 220, 220);
        pdf.line(margin, 277, 210 - margin, 277);
        
        pdf.setFontSize(9);
        pdf.setTextColor(150, 150, 150);
        pdf.text(`Document fiscal - Page ${i} sur ${totalPages}`, 105, 283, { align: 'center' });
      }

      pdf.save(fileName);
      return { success: true, fileName };

    } catch (error) {
      console.error('Erreur export déclaration:', error);
      throw error;
    }
  },

  // ========== EXPORT PAIEMENT ==========
  exportPayment: async (payment, fileName = `Paiement_${payment.id || 'unknown'}.pdf`) => {
    try {
      if (!payment) {
        throw new Error('Aucun paiement fourni');
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      // Fonctions utilitaires
      const safeText = (text, defaultValue = 'Non renseigné') => {
        if (text === null || text === undefined || text === '') {
          return defaultValue;
        }
        return text.toString();
      };

      const safeDate = (date, defaultValue = 'Non renseignée') => {
        if (!date) return defaultValue;
        try {
          return new Date(date).toLocaleDateString('fr-FR');
        } catch {
          return defaultValue;
        }
      };

      const safeNumber = (num) => {
        if (num === null || num === undefined || isNaN(num)) {
          return 0;
        }
        return Number(num);
      };

      // Couleurs pour paiements
      const colors = {
        primary: [46, 204, 113],
        secondary: [39, 174, 96],
        accent: [52, 152, 219],
        warning: [241, 196, 15],
        danger: [231, 76, 60],
        dark: [44, 62, 80]
      };

      let yPos = 20;
      const margin = 20;
      const contentWidth = 170;

      // === EN-TÊTE REÇU ===
      pdf.setFillColor(...colors.primary);
      pdf.rect(0, 0, 210, 55, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(26);
      pdf.setFont('helvetica', 'bold');
      pdf.text('REÇU DE PAIEMENT', 105, 28, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Quittance Officielle de Paiement', 105, 36, { align: 'center' });
      
      // Référence
      const transId = safeText(payment.transactionId, payment.id.substring(0, 8).toUpperCase());
      pdf.setFontSize(11);
      pdf.text(`Réf: ${transId}`, margin, 20);
      
      const dateStr = new Date().toLocaleDateString('fr-FR');
      pdf.text(dateStr, 210 - margin, 20, { align: 'right' });

      yPos = 65;

      // === MONTANT ===
      pdf.setTextColor(...colors.secondary);
      pdf.setFontSize(32);
      pdf.setFont('helvetica', 'bold');
      const amount = safeNumber(payment.amount);
      pdf.text(`${amount.toLocaleString()} ARIARY`, 105, yPos, { align: 'center' });
      
      // Badge de statut
      const statusConfig = {
        'PENDING': { color: colors.warning, text: 'EN ATTENTE' },
        'COMPLETED': { color: colors.primary, text: 'COMPLÉTÉ' },
        'FAILED': { color: colors.danger, text: 'ÉCHOUÉ' },
        'REFUNDED': { color: colors.accent, text: 'REMBOURSÉ' }
      };
      
      const status = statusConfig[payment.status] || { color: colors.dark, text: payment.status || 'INCONNU' };
      pdf.setFillColor(...status.color);
      pdf.roundedRect(75, yPos + 10, 60, 15, 8, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text(status.text, 105, yPos + 20, { align: 'center' });

      yPos += 40;

      // === INFORMATIONS PAIEMENT ===
      const paymentInfo = [
        { label: 'Moyen de paiement', value: safeText(payment.provider) },
        { label: 'Type', value: safeText(payment.paymentType) },
        { label: 'Date', value: safeDate(payment.paidAt, safeDate(payment.createdAt)) },
        { label: 'Numéro de téléphone', value: safeText(payment.phoneNumber) },
        { label: 'NIF', value: safeText(payment.nifNumber) },
        { label: 'Reste à payer', value: `${safeNumber(payment.remainingAmount).toLocaleString()} ARIARY` }
      ];

      // Deux colonnes
      const col1X = margin;
      const col2X = margin + contentWidth/2 + 10;
      let col1Y = yPos;
      let col2Y = yPos;

      paymentInfo.forEach((info, index) => {
        const isFirstCol = index < 3;
        const x = isFirstCol ? col1X : col2X;
        let y = isFirstCol ? col1Y : col2Y;
        
        // Libellé
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...colors.dark);
        pdf.text(info.label, x, y + 5);
        
        // Valeur
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        pdf.text(info.value, x, y + 12);
        
        if (isFirstCol) {
          col1Y += 20;
        } else {
          col2Y += 20;
        }
      });

      yPos = Math.max(col1Y, col2Y) + 15;

      // === DÉCLARATION ASSOCIÉE ===
      if (payment.declaration) {
        pdf.setFillColor(250, 250, 250);
        pdf.roundedRect(margin, yPos, contentWidth, 35, 5, 5, 'F');
        pdf.setDrawColor(...colors.accent);
        pdf.roundedRect(margin, yPos, contentWidth, 35, 5, 5, 'D');
        
        pdf.setTextColor(...colors.accent);
        pdf.setFontSize(13);
        pdf.setFont('helvetica', 'bold');
        pdf.text('DÉCLARATION ASSOCIÉE', margin + 10, yPos + 12);
        
        pdf.setFontSize(10);
        pdf.setTextColor(...colors.dark);
        
        const decl = payment.declaration;
        const declInfo = [
          `Période: ${safeText(decl.period)}`,
          `Montant déclaré: ${safeNumber(decl.amount).toLocaleString()} ARIARY`,
          `Taxe: ${safeNumber(decl.taxAmount).toLocaleString()} ARIARY`
        ];
        
        declInfo.forEach((info, index) => {
          pdf.text(info, margin + 10, yPos + 22 + (index * 6));
        });
        
        yPos += 45;
      }

      // === NOTES ADMIN ===
      if (payment.adminNotes) {
        pdf.setFillColor(255, 253, 231);
        pdf.roundedRect(margin, yPos, contentWidth, 25, 5, 5, 'F');
        pdf.setDrawColor(255, 235, 179);
        pdf.roundedRect(margin, yPos, contentWidth, 25, 5, 5, 'D');
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(194, 124, 14);
        pdf.text('NOTES ADMINISTRATIVES', margin + 10, yPos + 10);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        const notes = safeText(payment.adminNotes);
        const notesLines = pdf.splitTextToSize(notes, contentWidth - 20);
        pdf.text(notesLines, margin + 10, yPos + 17);
      }

      // === PIED DE PAGE ===
      const totalPages = pdf.internal.getNumberOfPages();
      
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        
        pdf.setDrawColor(220, 220, 220);
        pdf.line(margin, 277, 210 - margin, 277);
        
        pdf.setFontSize(9);
        pdf.setTextColor(150, 150, 150);
        pdf.text(`Reçu de paiement - Page ${i} sur ${totalPages}`, 105, 283, { align: 'center' });
      }

      pdf.save(fileName);
      return { success: true, fileName };

    } catch (error) {
      console.error('Erreur export paiement:', error);
      throw error;
    }
  }
};