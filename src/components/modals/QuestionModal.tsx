import React, { useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { useAppDispatch } from '@/hooks/reduxHooks';
import { askQuestionRequest, answerQuestionRequest } from '@/redux/slices/questionSlice';
import { useAuth } from '@/contexts/AuthContext';

interface QuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  bikeId: string;
  mode: 'ask' | 'answer';
  questionId?: number;
  initialContent?: string;
}

const QuestionModal: React.FC<QuestionModalProps> = ({
  isOpen,
  onClose,
  bikeId,
  mode,
  questionId,
  initialContent = '',
}) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [content, setContent] = useState(initialContent);
  const isAskMode = mode === 'ask';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      if (isAskMode) {
        await dispatch(askQuestionRequest(bikeId, content));
      } else if (questionId) {
        await dispatch(answerQuestionRequest(bikeId, questionId, content));
      }
      setContent('');
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <MessageSquare className="h-5 w-5 mr-2" />
            {isAskMode ? 'Ask a Question' : 'Answer Question'}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isAskMode ? 'Your Question' : 'Your Answer'}
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={
                isAskMode
                  ? "Ask about the bike's condition, history, or any other details..."
                  : 'Provide your answer here...'
              }
              required
            />
          </div>
          <div className="mb-4">
            <p className="text-sm text-gray-600">
              {isAskMode
                ? 'Your question will be reviewed before being published and will be visible to all users.'
                : 'Your answer will be visible to all users.'}
            </p>
          </div>
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {isAskMode ? 'Submit Question' : 'Submit Answer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionModal;