import React, { useState } from "react";
import { X } from "lucide-react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import ConfirmDelete from "@/components/modals/ConfirmDelete";

interface ResolveDisputeFormProps {
  isOpen: boolean;
  onClose: () => void;
  dispute: {
    id: number;
    number: string;
    description: string;
    images?: string[];
  };
  onResolveSubmitted: (data: {
    r_status: string;
    resolution: string;
    resolution_notes: string;
  }) => Promise<void>;
}

const validationSchema = Yup.object({
  r_status: Yup.string().required("Status is required"),
  resolution: Yup.string().required("Resolution is required"),
  resolution_notes: Yup.string()
    .trim()
    .required("Resolution notes are required"),
});

const ResolveDisputeForm: React.FC<ResolveDisputeFormProps> = ({
  isOpen,
  onClose,
  dispute,
  onResolveSubmitted,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formValues, setFormValues] = useState<any>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const handleConfirmSubmit = async () => {
    if (!formValues) return;
    setIsLoading(true);
    try {
      await onResolveSubmitted(dispute?.id, formValues);
      setShowConfirm(false);
      onClose();
    } catch (err) {
      console.error("Failed to resolve dispute", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageClick = (image: string) => {
    setZoomedImage(image);
  };

  const handleCloseZoom = () => {
    setZoomedImage(null);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resolve-dispute-title"
    >
      <div className="relative w-full max-w-xl rounded-lg bg-white p-6 shadow-lg max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-2 top-2 text-gray-500 hover:text-gray-700 focus:outline-none"
          aria-label="Close resolve dispute form"
          disabled={isLoading}
        >
          <X size={24} />
        </button>
        <h3
          id="resolve-dispute-title"
          className="mb-4 text-lg font-semibold text-gray-900"
        >
          Resolve #{dispute.number} Dispute
        </h3>
        <Formik
          initialValues={{
            r_status: dispute?.r_status || 'pending',
            resolution: '',
            resolution_notes: "",
          }}
          validationSchema={validationSchema}
          onSubmit={(values) => {
            setFormValues(values);
            setShowConfirm(true);
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Dispute Description
                </label>
                <p className="rounded-lg bg-gray-100 p-3 text-sm text-gray-700">
                  {dispute.description}
                </p>
              </div>
              {dispute.images && dispute.images.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Dispute Images ({dispute.images.length})
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {dispute.images.map((image, index) => (
                      <div
                        key={index}
                        className="relative cursor-pointer"
                        onClick={() => handleImageClick(image)}
                        role="button"
                        aria-label={`View dispute image ${index + 1}`}
                      >
                        <img
                          src={image}
                          alt={`Dispute image ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label
                  htmlFor="r_status"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Status
                </label>
                <Field
                  as="select"
                  id="r_status"
                  name="r_status"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading}
                >
                  <option value="pending">Pending</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </Field>
                <ErrorMessage
                  name="r_status"
                  component="div"
                  className="mt-1 text-sm text-red-500"
                />
              </div>
              <div>
                <label
                  htmlFor="resolution"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Resolution
                </label>
                <Field
                  as="select"
                  id="resolution"
                  name="resolution"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading}
                >
                  <option value="refunded">Refund</option>
                  <option value="no_refunded">No Refund</option>
                  <option value="replacement">Replacement</option>
                  <option value="other">Other</option>
                </Field>
                <ErrorMessage
                  name="resolution"
                  component="div"
                  className="mt-1 text-sm text-red-500"
                />
              </div>
              <div>
                <label
                  htmlFor="resolution_notes"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Resolution Notes
                </label>
                <Field
                  as="textarea"
                  id="resolution_notes"
                  name="resolution_notes"
                  rows={3}
                  placeholder="Add details about the resolution..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading}
                />
                <ErrorMessage
                  name="resolution_notes"
                  component="div"
                  className="mt-1 text-sm text-red-500"
                />
              </div>
              {/* Buttons aligned right */}
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-blue-400"
                  disabled={isSubmitting || isLoading}
                >
                  {isLoading ? "Submitting..." : "Resolve Dispute"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
      <ConfirmDelete
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmSubmit}
        loading={isLoading}
        title="Resolve Dispute"
        message="Are you sure you want to resolve this dispute? This action cannot be undone."
        confirmButtonText="Yes, Resolve"
        confirmingButtonText="Resolving..."
        cancelButtonText="Cancel"
      />
      {zoomedImage && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black bg-opacity-75"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed image modal"
        >
          <div className="relative max-w-4xl w-full max-h-[90vh] p-4">
            <button
              onClick={handleCloseZoom}
              className="absolute top-4 right-4 text-white hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close zoomed image"
            >
              <X size={32} />
            </button>
            <img
              src={zoomedImage}
              alt="Zoomed dispute image"
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ResolveDisputeForm;