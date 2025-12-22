import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { declarationsAPI } from '../services/api';
import DeclarationDetail from './../components/Declarations/DeclarationDetail';

const DeclarationDetailPage = () => {
  const { declarationId } = useParams();
  const navigate = useNavigate();
  const [declaration, setDeclaration] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeclaration();
  }, [declarationId]);

  const fetchDeclaration = async () => {
    try {
      setLoading(true);
      const response = await declarationsAPI.getDeclarationDetail(declarationId);
      setDeclaration(response.data.data.declaration);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-blue-600 hover:text-blue-800"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Retour
        </button>
      </div>

      <h1 className="text-2xl font-bold text-gray-800 mb-8">
        Détails de la Déclaration
      </h1>

      {declaration && <DeclarationDetail declaration={declaration} onUpdate={fetchDeclaration} />}
    </div>
  );
};

export default DeclarationDetailPage;