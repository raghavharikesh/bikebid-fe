import React from "react";

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  walletAction: "credit" | "debit";
  amount: string;
  setAmount: (value: string) => void;
  balance?: number;
}

const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  walletAction,
  amount,
  setAmount,
  balance,
}) => {
  const formatBalance = (value: number | string | null | undefined): string => {
    if (value == null || value === "") return "0";

    const num = Number(value);

    return num.toLocaleString("en-US", {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 capitalize">
          {walletAction} Wallet
        </h3>

        <form onSubmit={onSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (MAD)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              step="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={
                walletAction === "credit"
                  ? "Minimum: 10,000 MAD"
                  : "Enter amount to debit"
              }
              required
            />

            {/* Validation messages */}
            {walletAction === "credit" &&
              amount &&
              Number(amount) < 10000 && (
                <p className="text-red-500 text-sm mt-2">
                  Minimum amount is 10,000 MAD
                </p>
              )}

            {walletAction === "debit" &&
              amount &&
              (Number(amount) <= 0 ||
                Number(amount) > (balance ?? 0)) && (
                <p className="text-red-500 text-sm mt-2">
                  Debit must be greater than 0 and less than balance
                </p>
              )}
          </div>

          {/* Balance info */}
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              Available Amount: {formatBalance(balance) ?? "N/A"}
            </p>
          </div>

          {/* Actions */}
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg 
                         hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                !amount ||
                (walletAction === "credit" && Number(amount) < 10000) ||
                (walletAction === "debit" &&
                  (Number(amount) <= 0 || Number(amount) > (balance ?? 0)))
              }
              className={`flex-1 px-4 py-2 rounded-lg transition-colors 
                ${
                  walletAction === "credit"
                    ? "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    : "bg-red-600 text-white hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                }`}
            >
              {walletAction === "credit" ? "Credit" : "Debit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WalletModal;
