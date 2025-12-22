import React, { useState } from 'react';
import { declarationsAPI } from '../../services/api';
import { pdfExport } from '../../services/pdfExport';

const DeclarationDetail = ({ declaration, onUpdate }) => {
  const [validationModal, setValidationModal] = useState(false);
  const [validationType, setValidationType] = useState('VALIDATED');
  const [notes, setNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleValidation = async () => {
    try {
      setProcessing(true);
      await declarationsAPI.validateDeclaration(declaration.id, {
        status: validationType,
        internalNotes: notes,
        ...(validationType === 'REJECTED' && { rejectionReason: notes })
      });
      onUpdate();
      setValidationModal(false);
      setNotes('');
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      setExporting(true);
      
      // Préparer les données avec toutes les valeurs nécessaires
      const declData = {
        ...declaration,
        id: declaration.id || '',
        nifNumber: declaration.nifNumber || '',
        period: declaration.period || '',
        amount: declaration.amount || 0,
        taxAmount: declaration.taxAmount || 0,
        paidAmount: declaration.paidAmount || 0,
        remainingAmount: declaration.remainingAmount || 0,
        status: declaration.status || 'PENDING',
        activityType: declaration.activityType || 'AUTRE',
        priority: declaration.priority || 'LOW',
        description: declaration.description || '',
        internalNotes: declaration.internalNotes || '',
        rejectionReason: declaration.rejectionReason || '',
        validatedAt: declaration.validatedAt,
        validatedBy: declaration.validatedBy,
        createdAt: declaration.createdAt,
        user: declaration.user || {}
      };
      
      const fileName = `Declaration_${declData.nifNumber || declData.id.substring(0, 8)}_${Date.now()}.pdf`;
      await pdfExport.exportDeclaration(declData, fileName);
      
    } catch (error) {
      console.error('Erreur export PDF:', error);
      alert('Erreur lors de l\'export PDF. Vérifiez la console pour plus de détails.');
    } finally {
      setExporting(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'PENDING': 'bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border border-yellow-200',
      'VALIDATED': 'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border border-green-200',
      'REJECTED': 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border border-red-200',
      'PARTIALLY_PAID': 'bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 border border-blue-200',
      'PAID': 'bg-gradient-to-r from-purple-100 to-purple-50 text-purple-800 border border-purple-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'LOW': 'bg-gradient-to-r from-gray-100 to-gray-50 text-gray-800 border border-gray-200',
      'MEDIUM': 'bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border border-yellow-200',
      'HIGH': 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border border-red-200'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-MG', {
      style: 'currency',
      currency: 'MGA',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non disponible';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      {/* Carte principale */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        {/* En-tête avec boutons */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Déclaration #{declaration.id.substring(0, 8).toUpperCase()}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(declaration.status)} shadow-sm`}>
                {declaration.status.replace('_', ' ')}
              </span>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getPriorityColor(declaration.priority)} shadow-sm`}>
                {declaration.priority} PRIORITÉ
              </span>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-purple-800 text-white rounded-lg hover:from-purple-700 hover:to-purple-900 shadow-lg flex items-center transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl"
            >
              {exporting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Génération...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Exporter PDF
                </>
              )}
            </button>

            {declaration.status === 'PENDING' && (
              <>
                <button
                  onClick={() => {
                    setValidationModal(true);
                    setValidationType('VALIDATED');
                  }}
                  className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-green-700 text-white rounded-lg hover:from-green-600 hover:to-green-800 shadow-lg transition-all duration-300 hover:shadow-xl"
                >
                  Valider
                </button>
                <button
                  onClick={() => {
                    setValidationModal(true);
                    setValidationType('REJECTED');
                  }}
                  className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-lg hover:from-red-600 hover:to-red-800 shadow-lg transition-all duration-300 hover:shadow-xl"
                >
                  Rejeter
                </button>
              </>
            )}
          </div>
        </div>

        {/* Grid d'informations */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Informations de base */}
          <div className="space-y-5">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2 text-lg">Informations Générales</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-500 block mb-1">NIF Déclarant</label>
                <p className="font-medium text-gray-800 p-2 bg-gray-50 rounded-lg">{declaration.nifNumber}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500 block mb-1">Période Fiscale</label>
                <p className="font-medium text-gray-800 p-2 bg-gray-50 rounded-lg">{declaration.period}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500 block mb-1">Type d'Activité</label>
                <p className="font-medium text-gray-800 p-2 bg-gray-50 rounded-lg">{declaration.activityType}</p>
              </div>
              {declaration.user && (
                <div>
                  <label className="text-sm text-gray-500 block mb-1">Déclarant</label>
                  <p className="font-medium text-gray-800 p-2 bg-blue-50 rounded-lg border border-blue-100">
                    {declaration.user.firstName} {declaration.user.lastName}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Montants */}
          <div className="space-y-5">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2 text-lg">Situation Financière</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-500 block mb-1">Montant Déclaré</label>
                <p className="font-bold text-lg text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  {formatAmount(declaration.amount)}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500 block mb-1">Taxe Calculée</label>
                <p className="font-bold text-lg text-green-700 p-3 bg-green-50 rounded-lg border border-green-200">
                  {formatAmount(declaration.taxAmount)}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-500 block mb-1">Payé</label>
                  <p className="font-bold text-lg text-blue-700 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    {formatAmount(declaration.paidAmount)}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500 block mb-1">Reste</label>
                  <p className="font-bold text-lg text-red-700 p-3 bg-red-50 rounded-lg border border-red-200">
                    {formatAmount(declaration.remainingAmount)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Dates et validation */}
          <div className="space-y-5">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2 text-lg">Chronologie</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-500 block mb-1">Date de Création</label>
                <p className="font-medium text-gray-800 p-2 bg-gray-50 rounded-lg">
                  {formatDate(declaration.createdAt)}
                </p>
              </div>
              {declaration.validatedAt && (
                <div>
                  <label className="text-sm text-gray-500 block mb-1">Date Validation</label>
                  <p className="font-medium text-green-800 p-2 bg-green-50 rounded-lg border border-green-200">
                    {formatDate(declaration.validatedAt)}
                  </p>
                </div>
              )}
              {declaration.validatedBy && (
                <div>
                  <label className="text-sm text-gray-500 block mb-1">Validé par</label>
                  <p className="font-medium text-gray-800 p-2 bg-blue-50 rounded-lg border border-blue-100">
                    Admin #{declaration.validatedBy.substring(0, 8).toUpperCase()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description et notes */}
        <div className="space-y-6">
          {declaration.description && (
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-5 border border-gray-200">
              <h4 className="font-semibold text-gray-700 mb-3 text-lg flex items-center">
                <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Description
              </h4>
              <p className="text-gray-700 leading-relaxed">{declaration.description}</p>
            </div>
          )}

          {declaration.internalNotes && (
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200">
              <h4 className="font-semibold text-blue-700 mb-3 text-lg flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Notes Internes
              </h4>
              <p className="text-blue-700 leading-relaxed">{declaration.internalNotes}</p>
            </div>
          )}

          {declaration.rejectionReason && (
            <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-xl p-5 border border-red-200">
              <h4 className="font-semibold text-red-700 mb-3 text-lg flex items-center">
                <svg className="w-5 h-5 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Raison du Rejet
              </h4>
              <p className="text-red-700 leading-relaxed">{declaration.rejectionReason}</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal de validation */}
      {validationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">
                {validationType === 'VALIDATED' ? '✅ Valider la Déclaration' : '❌ Rejeter la Déclaration'}
              </h3>
              <button
                onClick={() => {
                  setValidationModal(false);
                  setNotes('');
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
                disabled={processing}
              >
                ×
              </button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {validationType === 'VALIDATED' ? 'Notes internes (optionnel)' : 'Raison du rejet *'}
                {validationType === 'REJECTED' && <span className="text-red-500 ml-1">*</span>}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                rows="4"
                placeholder={
                  validationType === 'VALIDATED' 
                    ? 'Ajouter des notes internes pour cette validation...' 
                    : 'Expliquez en détail la raison du rejet...'
                }
                required={validationType === 'REJECTED'}
              />
              {validationType === 'REJECTED' && (
                <p className="text-sm text-gray-500 mt-2">
                  Cette raison sera visible par l'utilisateur
                </p>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setValidationModal(false);
                  setNotes('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50"
                disabled={processing}
              >
                Annuler
              </button>
              <button
                onClick={handleValidation}
                className={`px-6 py-2 rounded-lg text-white font-medium transition-all ${
                  validationType === 'VALIDATED'
                    ? 'bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800'
                    : 'bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800'
                } disabled:opacity-50 disabled:cursor-not-allowed shadow-lg`}
                disabled={processing || (validationType === 'REJECTED' && !notes.trim())}
              >
                {processing ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Traitement...
                  </span>
                ) : (
                  validationType === 'VALIDATED' ? 'Confirmer la validation' : 'Confirmer le rejet'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DeclarationDetail;