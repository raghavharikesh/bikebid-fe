import { X } from 'lucide-react';

interface WalletInstructionsProps {
  isOpen: boolean;
  onClose: () => void;
}

const WalletInstructions: React.FC<WalletInstructionsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Add Wallet Funds
        </h3>

        <div className="space-y-3 text-gray-700 text-sm">
          <p>⚠️ Only <strong>Admin</strong> can add balance to your wallet.</p>
          <p>💰 You must send a minimum offline deposit of <strong>10,000 MAD</strong> directly to Admin.</p>
          <p>✅ Once verified, Admin will manually credit the amount to your wallet.</p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export default WalletInstructions;