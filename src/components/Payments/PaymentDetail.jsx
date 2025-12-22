import React, { useState } from 'react';
import { paymentsAPI } from '../../services/api';
import { pdfExport } from '../../services/pdfExport';

const PaymentDetail = ({ payment, onUpdate }) => {
  const [refundModal, setRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [showMetadata, setShowMetadata] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleRefund = async () => {
    try {
      setProcessing(true);
      await paymentsAPI.refundPayment(payment.id, {
        reason: refundReason
      });
      onUpdate();
      setRefundModal(false);
      setRefundReason('');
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
      const paymentData = {
        ...payment,
        id: payment.id || '',
        amount: payment.amount || 0,
        remainingAmount: payment.remainingAmount || 0,
        provider: payment.provider || 'ORANGE_MONEY',
        paymentType: payment.paymentType || 'FULL',
        status: payment.status || 'PENDING',
        transactionId: payment.transactionId || payment.id,
        nifNumber: payment.nifNumber || '',
        phoneNumber: payment.phoneNumber || '',
        paidAt: payment.paidAt,
        refundedAt: payment.refundedAt,
        refundReason: payment.refundReason || '',
        adminNotes: payment.adminNotes || '',
        metadata: payment.metadata || {},
        user: payment.user || {},
        declaration: payment.declaration || {}
      };
      
      const fileName = `Reçu_Paiement_${paymentData.transactionId}_${Date.now()}.pdf`;
      await pdfExport.exportPayment(paymentData, fileName);
      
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
      'COMPLETED': 'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border border-green-200',
      'FAILED': 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border border-red-200',
      'REFUNDED': 'bg-gradient-to-r from-gray-100 to-gray-50 text-gray-800 border border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getProviderColor = (provider) => {
    const colors = {
      'ORANGE_MONEY': 'bg-gradient-to-r from-orange-100 to-orange-50 text-orange-800 border border-orange-200',
      'MVOLA': 'bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 border border-blue-200',
      'AIRTEL_MONEY': 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border border-red-200'
    };
    return colors[provider] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentTypeColor = (type) => {
    const colors = {
      'FULL': 'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border border-green-200',
      'PARTIAL': 'bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 border border-blue-200'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-MG', {
      style: 'currency',
      currency: 'MGA',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return 'Non disponible';
    return new Date(date).toLocaleDateString('fr-FR', {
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
              Paiement #{payment.transactionId || payment.id.substring(0, 8).toUpperCase()}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(payment.status)} shadow-sm`}>
                {payment.status}
              </span>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getProviderColor(payment.provider)} shadow-sm`}>
                {payment.provider.replace('_', ' ')}
              </span>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getPaymentTypeColor(payment.paymentType)} shadow-sm`}>
                {payment.paymentType === 'FULL' ? 'Paiement complet' : 'Paiement partiel'}
              </span>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-green-800 text-white rounded-lg hover:from-green-700 hover:to-green-900 shadow-lg flex items-center transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl"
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
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Exporter PDF
                </>
              )}
            </button>

            {payment.status === 'COMPLETED' && payment.refundedAt === null && (
              <button
                onClick={() => setRefundModal(true)}
                className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-lg hover:from-red-600 hover:to-red-800 shadow-lg transition-all duration-300 hover:shadow-xl"
              >
                Rembourser
              </button>
            )}
          </div>
        </div>

        {/* Grid d'informations */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Informations de paiement */}
          <div className="space-y-5">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2 text-lg">Informations de Paiement</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-500 block mb-1">Montant</label>
                <p className="font-bold text-2xl text-green-700 p-3 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200">
                  {formatAmount(payment.amount)}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500 block mb-1">Type de paiement</label>
                <p className="font-medium text-gray-800 p-2 bg-gray-50 rounded-lg">{payment.paymentType}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500 block mb-1">Reste à payer</label>
                <p className="font-bold text-lg text-red-700 p-2 bg-red-50 rounded-lg border border-red-200">
                  {formatAmount(payment.remainingAmount)}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500 block mb-1">Fournisseur</label>
                <p className="font-medium text-gray-800 p-2 bg-gray-50 rounded-lg">{payment.provider.replace('_', ' ')}</p>
              </div>
            </div>
          </div>

          {/* Informations déclaration et utilisateur */}
          <div className="space-y-5">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2 text-lg">Déclaration et Déclarant</h3>
            <div className="space-y-3">
              {payment.declaration && (
                <div>
                  <label className="text-sm text-gray-500 block mb-1">Déclaration</label>
                  <p className="font-medium text-gray-800 p-2 bg-blue-50 rounded-lg border border-blue-100">
                    #{payment.declaration.id?.substring(0, 8).toUpperCase()}
                    {payment.declaration.period && (
                      <span className="text-sm text-gray-600 ml-2">({payment.declaration.period})</span>
                    )}
                  </p>
                </div>
              )}
              <div>
                <label className="text-sm text-gray-500 block mb-1">NIF</label>
                <p className="font-medium text-gray-800 p-2 bg-gray-50 rounded-lg">{payment.nifNumber}</p>
              </div>
              {payment.user && (
                <div>
                  <label className="text-sm text-gray-500 block mb-1">Déclarant</label>
                  <p className="font-medium text-gray-800 p-2 bg-green-50 rounded-lg border border-green-100">
                    {payment.user.firstName} {payment.user.lastName}
                  </p>
                </div>
              )}
              <div>
                <label className="text-sm text-gray-500 block mb-1">Téléphone</label>
                <p className="font-medium text-gray-800 p-2 bg-gray-50 rounded-lg">{payment.phoneNumber}</p>
              </div>
            </div>
          </div>

          {/* Dates et historique */}
          <div className="space-y-5">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2 text-lg">Chronologie</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-500 block mb-1">Date de création</label>
                <p className="font-medium text-gray-800 p-2 bg-gray-50 rounded-lg">
                  {formatDate(payment.createdAt)}
                </p>
              </div>
              <div>
                <label className="text-sm text-gray-500 block mb-1">Date de paiement</label>
                <p className="font-medium text-green-800 p-2 bg-green-50 rounded-lg border border-green-200">
                  {formatDate(payment.paidAt) || 'En attente'}
                </p>
              </div>
              {payment.processedBy && (
                <div>
                  <label className="text-sm text-gray-500 block mb-1">Traité par</label>
                  <p className="font-medium text-gray-800 p-2 bg-blue-50 rounded-lg border border-blue-100">
                    {payment.processedBy ? `Admin #${payment.processedBy.substring(0, 8).toUpperCase()}` : 'Système'}
                  </p>
                </div>
              )}
              {payment.refundedAt && (
                <div>
                  <label className="text-sm text-gray-500 block mb-1">Remboursé le</label>
                  <p className="font-medium text-red-800 p-2 bg-red-50 rounded-lg border border-red-200">
                    {formatDate(payment.refundedAt)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notes et métadonnées */}
        <div className="space-y-6">
          {payment.adminNotes && (
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200">
              <h4 className="font-semibold text-blue-700 mb-3 text-lg flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Notes Administrateur
              </h4>
              <p className="text-blue-700 leading-relaxed">{payment.adminNotes}</p>
            </div>
          )}

          {payment.refundReason && (
            <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-xl p-5 border border-red-200">
              <h4 className="font-semibold text-red-700 mb-3 text-lg flex items-center">
                <svg className="w-5 h-5 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Raison du Remboursement
              </h4>
              <p className="text-red-700 leading-relaxed">{payment.refundReason}</p>
            </div>
          )}

          {payment.metadata && Object.keys(payment.metadata).length > 0 && (
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-5 border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold text-gray-700 text-lg flex items-center">
                  <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Métadonnées de Transaction
                </h4>
                <button
                  onClick={() => setShowMetadata(!showMetadata)}
                  className="text-sm px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors"
                >
                  {showMetadata ? 'Cacher' : 'Afficher'}
                </button>
              </div>
              {showMetadata && (
                <div className="bg-white rounded-lg p-4 border border-gray-300">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap overflow-x-auto">
                    {JSON.stringify(payment.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions rapides */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="font-semibold text-gray-700 mb-4 text-lg">Actions Rapides</h3>
          <div className="flex flex-wrap gap-3">
            {payment.declarationId && (
              <button
                onClick={() => {
                  window.location.href = `/admin/declarations/${payment.declarationId}`;
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-100 to-blue-50 text-blue-700 rounded-lg hover:from-blue-200 hover:to-blue-100 border border-blue-200 flex items-center transition-all duration-300"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Voir la déclaration
              </button>
            )}
            
            {payment.userId && (
              <button
                onClick={() => {
                  window.location.href = `/admin/users/${payment.userId}`;
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-green-100 to-green-50 text-green-700 rounded-lg hover:from-green-200 hover:to-green-100 border border-green-200 flex items-center transition-all duration-300"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Voir l'utilisateur
              </button>
            )}
            
            <button
              onClick={() => {
                navigator.clipboard.writeText(payment.transactionId || payment.id);
                alert('ID de transaction copié dans le presse-papiers !');
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-gray-100 to-gray-50 text-gray-700 rounded-lg hover:from-gray-200 hover:to-gray-100 border border-gray-200 flex items-center transition-all duration-300"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copier l'ID transaction
            </button>
          </div>
        </div>
      </div>

      {/* Modal de remboursement */}
      {refundModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-red-700 flex items-center">
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Confirmer le Remboursement
              </h3>
              <button
                onClick={() => {
                  setRefundModal(false);
                  setRefundReason('');
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
                disabled={processing}
              >
                ×
              </button>
            </div>
            
            <div className="mb-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-gray-700 mb-2">
                  Vous êtes sur le point de rembourser le paiement de{' '}
                  <span className="font-bold text-red-700 text-lg">{formatAmount(payment.amount)}</span>.
                </p>
                <p className="text-sm text-red-600">
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  Cette action est irréversible.
                </p>
              </div>
              
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Raison du remboursement *
                <span className="text-red-500 ml-1">*</span>
              </label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-4 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all"
                rows="4"
                placeholder="Détaillez la raison du remboursement..."
                required
              />
              <p className="text-sm text-gray-500 mt-2">
                Cette raison sera enregistrée dans l'historique
              </p>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setRefundModal(false);
                  setRefundReason('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50"
                disabled={processing}
              >
                Annuler
              </button>
              <button
                onClick={handleRefund}
                className="px-6 py-2 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-lg hover:from-red-600 hover:to-red-800 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                disabled={processing || !refundReason.trim()}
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
                  'Confirmer le remboursement'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PaymentDetail;