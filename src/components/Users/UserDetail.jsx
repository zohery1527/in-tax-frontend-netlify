import React, { useState } from 'react';
import usersAPI from '../../services/api';
import { pdfExport } from '../../services/pdfExport';

const UserDetail = ({ user, onUpdate }) => {
  const [statusModal, setStatusModal] = useState(false);
  const [statusAction, setStatusAction] = useState('');
  const [reason, setReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleStatusUpdate = async () => {
    try {
      setProcessing(true);
      await usersAPI.updateUserStatus(user.id, {
        status: statusAction,
        reason: reason
      });
      onUpdate();
      setStatusModal(false);
      setReason('');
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
      const userData = {
        ...user,
        id: user.id || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phoneNumber: user.phoneNumber || '',
        nifNumber: user.nifNumber || '',
        nifStatus: user.nifStatus || 'PENDING',
        role: user.role || 'VENDEUR',
        activityType: user.activityType || 'AUTRE',
        isActive: user.isActive !== undefined ? user.isActive : true,
        rejectionReason: user.rejectionReason || '',
        suspensionReason: user.suspensionReason || '',
        nifAttributionDate: user.nifAttributionDate,
        lastActivityAt: user.lastActivityAt,
        createdAt: user.createdAt,
        zone: user.zone || {},
        zoneId: user.zoneId
      };
      
      const fileName = `Fiche_${userData.lastName || 'Utilisateur'}_${Date.now()}.pdf`;
      await pdfExport.exportUser(userData, fileName);
      
    } catch (error) {
      console.error('Erreur export PDF:', error);
      alert('Erreur lors de l\'export PDF. Vérifiez la console pour plus de détails.');
    } finally {
      setExporting(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'VALIDATED': 'bg-green-100 text-green-800',
      'REJECTED': 'bg-red-100 text-red-800',
      'SUSPENDED': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getRoleColor = (role) => {
    const colors = {
      'VENDEUR': 'bg-blue-100 text-blue-800',
      'ADMIN': 'bg-purple-100 text-purple-800',
      'AGENT': 'bg-indigo-100 text-indigo-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  // Afficher les informations de la zone
  const getZoneInfo = () => {
    if (user.zone && user.zone.name) {
      return user.zone.name;
    }
    return user.zoneId ? `Zone ${user.zoneId}` : 'Non assignée';
  };

  return (
    <>
      {/* Carte principale */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
            </div>
            <div className="ml-4">
              <h2 className="text-xl font-semibold text-gray-800">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-gray-600">{user.nifNumber || 'NIF non attribué'}</p>
            </div>
          </div>
          
          {/* Boutons d'action */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg hover:from-blue-700 hover:to-blue-900 shadow-lg flex items-center transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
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
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Exporter PDF
                </>
              )}
            </button>

            <button
              onClick={() => {
                setStatusModal(true);
                setStatusAction('VALIDATED');
              }}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-700 text-white rounded-lg hover:from-green-600 hover:to-green-800 shadow-lg transition-all duration-300"
            >
              Valider NIF
            </button>
            
            <button
              onClick={() => {
                setStatusModal(true);
                setStatusAction('REJECTED');
              }}
              className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-lg hover:from-red-600 hover:to-red-800 shadow-lg transition-all duration-300"
            >
              Rejeter
            </button>
          </div>
        </div>

        {/* Grid d'informations */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {/* Informations personnelles */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-700 mb-2 border-b pb-2">Informations Personnelles</h3>
            <div>
              <label className="text-sm text-gray-500">Téléphone</label>
              <p className="font-medium">{user.phoneNumber}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">NIF</label>
              <p className="font-medium">{user.nifNumber || 'En attente'}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Date attribution NIF</label>
              <p className="font-medium">
                {user.nifAttributionDate 
                  ? new Date(user.nifAttributionDate).toLocaleDateString('fr-FR')
                  : 'Non attribué'
                }
              </p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Date d'inscription</label>
              <p className="font-medium">
                {new Date(user.createdAt).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>

          {/* Statut et rôle */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-700 mb-2 border-b pb-2">Statut</h3>
            <div>
              <label className="text-sm text-gray-500">Statut NIF</label>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(user.nifStatus)}`}>
                {user.nifStatus}
              </span>
            </div>
            <div>
              <label className="text-sm text-gray-500">Rôle</label>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(user.role)}`}>
                {user.role}
              </span>
            </div>
            <div>
              <label className="text-sm text-gray-500">Type d'activité</label>
              <p className="font-medium">{user.activityType}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Statut compte</label>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {user.isActive ? 'Actif' : 'Inactif'}
              </span>
            </div>
          </div>

          {/* Zone et dates */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-700 mb-2 border-b pb-2">Localisation</h3>
            <div>
              <label className="text-sm text-gray-500">Zone</label>
              <p className="font-medium">{getZoneInfo()}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Région</label>
              <p className="font-medium">{user.zone?.region || 'Non spécifiée'}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Dernière activité</label>
              <p className="font-medium">
                {user.lastActivityAt 
                  ? new Date(user.lastActivityAt).toLocaleString('fr-FR')
                  : 'Jamais'
                }
              </p>
            </div>
            {user.validatedBy && (
              <div>
                <label className="text-sm text-gray-500">Validé par</label>
                <p className="font-medium">{user.validatedBy}</p>
              </div>
            )}
          </div>
        </div>

        {/* Section historique */}
        <div className="space-y-4">
          {user.rejectionReason && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg shadow-sm">
              <h4 className="font-semibold text-red-700 mb-2 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Raison du rejet
              </h4>
              <p className="text-red-600">{user.rejectionReason}</p>
            </div>
          )}

          {user.suspensionReason && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg shadow-sm">
              <h4 className="font-semibold text-yellow-700 mb-2 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                Raison de suspension
              </h4>
              <p className="text-yellow-600">{user.suspensionReason}</p>
              {user.suspendedAt && (
                <p className="text-yellow-500 text-sm mt-2">
                  Suspendu le: {new Date(user.suspendedAt).toLocaleDateString('fr-FR')}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal de changement de statut */}
      {statusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">
                {statusAction === 'VALIDATED' ? '✅ Valider le NIF' : '❌ Rejeter le NIF'}
              </h3>
              <button
                onClick={() => {
                  setStatusModal(false);
                  setReason('');
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
                disabled={processing}
              >
                ×
              </button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {statusAction === 'VALIDATED' ? 'Notes (optionnel)' : 'Raison du rejet *'}
                {statusAction === 'REJECTED' && <span className="text-red-500 ml-1">*</span>}
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                rows="4"
                placeholder={
                  statusAction === 'VALIDATED' 
                    ? 'Ajouter des notes internes pour cette validation...' 
                    : 'Expliquez en détail la raison du rejet...'
                }
                required={statusAction === 'REJECTED'}
              />
              {statusAction === 'REJECTED' && (
                <p className="text-sm text-gray-500 mt-2">
                  Cette raison sera visible par l'utilisateur
                </p>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setStatusModal(false);
                  setReason('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50"
                disabled={processing}
              >
                Annuler
              </button>
              <button
                onClick={handleStatusUpdate}
                className={`px-6 py-2 rounded-lg text-white font-medium transition-all ${
                  statusAction === 'VALIDATED'
                    ? 'bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800'
                    : 'bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800'
                } disabled:opacity-50 disabled:cursor-not-allowed shadow-lg`}
                disabled={processing || (statusAction === 'REJECTED' && !reason.trim())}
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
                  statusAction === 'VALIDATED' ? 'Confirmer la validation' : 'Confirmer le rejet'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserDetail;