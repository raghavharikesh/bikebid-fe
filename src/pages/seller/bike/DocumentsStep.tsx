import React from 'react';
import { AlertCircle, FileText, Upload, X } from 'lucide-react';

const DocumentsStep = ({ formik, carteGrise, setCarteGrise, additionalDocs, setAdditionalDocs, handleDocumentUpload, isEdit }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <h2 className="text-xl font-semibold text-gray-900 mb-6">Required Documents</h2>
    <div className="p-4 bg-yellow-50 rounded-lg">
      <div className="flex items-start space-x-3">
        <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
        <div>
          <h4 className="text-sm font-medium text-yellow-800">Document Requirements</h4>
          <ul className="text-sm text-yellow-700 mt-1 list-disc list-inside">
            <li>Carte Grise must be in your name or you must have authorization</li>
            <li>Documents will be verified by admin before listing approval</li>
            <li>Ensure all documents are clear and readable</li>
            <li>Additional documents can help build buyer confidence</li>
          </ul>
        </div>
      </div>
    </div>
    <div className="space-y-6 mt-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Carte Grise (Vehicle Registration) *
        </label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
          <div className="text-center">
            <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-2">Upload clear photo or scan of your Carte Grise</p>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) => handleDocumentUpload(e, 'carte_grise')}
              onBlur={() => formik.setFieldTouched('carte_grise', true)}
              className="hidden"
              id="carte-grise-upload"
            />
            <label
              htmlFor="carte-grise-upload"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer inline-flex items-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>Upload Carte Grise</span>
            </label>
            {formik.touched.carte_grise && formik.errors.carte_grise && (
              <p className="text-red-500 text-sm mt-2 text-center">{formik.errors.carte_grise}</p>
            )}
          </div>
          {(formik.values.carte_grise || carteGrise) && (
            <div className="mt-2 text-sm text-green-600 text-center">
              {(isEdit || formik.values.carte_grise instanceof File) && "✓ "}
              {formik.values.carte_grise instanceof File
                ? formik.values.carte_grise.name
                : typeof formik.values.carte_grise === "string"
                ? formik.values.carte_grise.split("/").pop()
                : carteGrise instanceof File
                ? carteGrise.name
                : typeof carteGrise === "string"
                ? carteGrise.split("/").pop()
                : ""}
            </div>
          )}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Additional Documents (Optional)</label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
          <div className="text-center">
            <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-2">Service records, warranty documents, etc.</p>
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
              onChange={(e) => handleDocumentUpload(e, 'additional_docs')}
              className="hidden"
              id="additional-docs-upload"
            />
            <label
              htmlFor="additional-docs-upload"
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors cursor-pointer inline-flex items-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>Upload Documents</span>
            </label>
          </div>
          {additionalDocs?.length > 0 && (
            <div className="mt-2">
              <p className="text-sm font-medium text-gray-700 mb-1">Uploaded:</p>
              {additionalDocs.map((doc, index) => (
                <div key={index} className="text-sm text-green-600 flex items-center space-x-2">
                  <span>✓ {doc instanceof File ? doc.name : typeof doc === 'string' ? doc.split('/').pop() : ''}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const updatedDocs = additionalDocs.filter((_, i) => i !== index);
                      setAdditionalDocs(updatedDocs);
                      formik.setFieldValue('additional_docs', updatedDocs);
                    }}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/*{(formik.values.additional_docs.length > 0 || (additionalDocs && additionalDocs.length > 0)) && (
            <div className="mt-2">
              <p className="text-sm font-medium text-gray-700 mb-1">Uploaded:</p>
              {formik.values.additional_docs.map((doc, index) => (
                <div key={`new-${index}`} className="text-sm text-green-600">
                  ✓ {doc instanceof File ? doc.name : doc}
                </div>
              ))}
              {additionalDocs?.map((doc, index) => (
                <div key={`old-${index}`} className="text-sm text-green-600">
                  {(isEdit || doc instanceof File) && "✓ "}
                  {doc instanceof File ? doc.name : typeof doc === "string" ? doc.split("/").pop() : ""}
                </div>
              ))}
            </div>
          )}*/}
        </div>
      </div>
    </div>
  </div>
);

export default DocumentsStep;