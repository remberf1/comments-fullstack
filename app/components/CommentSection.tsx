"use client";

import { useState } from "react";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  score: number;
  author: {
    id: string;
    name: string;
    image: string;
  };
  replies: Comment[];
}

interface CommentSectionProps {
  initialComments: Comment[];
  currentUser: {
    id: string;
    name: string;
    email: string;
    image: string;
  };
}

export default function CommentSection({ initialComments, currentUser }: CommentSectionProps) {
  const [comments, setComments] = useState(initialComments);

  const handleVote = async (commentId: string, value: number) => {
    try {
      const response = await fetch(`/api/comments/${commentId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });

      if (response.ok) {
        const { newScore } = await response.json();
        setComments((prevComments) =>
          updateCommentScore(prevComments, commentId, newScore)
        );
      }
    } catch (error) {
      console.error("Vote failed:", error);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          currentUser={currentUser}
          onVote={handleVote}
        />
      ))}
    </div>
  );
}

function updateCommentScore(comments: Comment[], commentId: string, newScore: number): Comment[] {
  return comments.map((comment) => {
    if (comment.id === commentId) {
      return { ...comment, score: newScore };
    }
    if (comment.replies.length > 0) {
      return {
        ...comment,
        replies: updateCommentScore(comment.replies, commentId, newScore),
      };
    }
    return comment;
  });
}

function CommentItem({ comment, currentUser, onVote }: any) {
  const [showReplyForm, setShowReplyForm] = useState(false);

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm">
      <div className="flex gap-4">
        {/* Vote buttons */}
        <div className="flex flex-col items-center gap-2 bg-gray-50 rounded-md p-2 w-10">
          <button
            onClick={() => onVote(comment.id, 1)}
            className="text-gray-400 hover:text-[hsl(238,40%,52%)] transition-colors text-xl"
          >
            ▲
          </button>
          <span className="font-bold text-[hsl(238,40%,52%)]">{comment.score}</span>
          <button
            onClick={() => onVote(comment.id, -1)}
            className="text-gray-400 hover:text-[hsl(238,40%,52%)] transition-colors text-xl"
          >
            ▼
          </button>
        </div>

        {/* Comment content */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <img
                src={comment.author.image}
                alt={comment.author.name}
                className="w-8 h-8 rounded-full"
              />
              <span className="font-bold text-[hsl(212,24%,26%)]">{comment.author.name}</span>
              <span className="text-[hsl(211,10%,45%)] text-sm">
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
            </div>
            <button
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="text-[hsl(238,40%,52%)] font-medium hover:underline"
            >
              Reply
            </button>
          </div>
          <p className="text-[hsl(211,10%,45%)] mb-4">{comment.content}</p>
        </div>
      </div>

      {/* Reply form (simplified for now) */}
      {showReplyForm && (
        <div className="mt-4 ml-12">
          <textarea
            placeholder="Add a reply..."
            className="w-full p-3 border border-gray-200 rounded-lg resize-none"
            rows={3}
          />
          <div className="flex justify-end mt-2">
            <button className="bg-[hsl(238,40%,52%)] text-white px-4 py-2 rounded-lg hover:opacity-80">
              REPLY
            </button>
          </div>
        </div>
      )}

      {/* Replies */}
      {comment.replies.length > 0 && (
        <div className="ml-12 mt-6 pl-6 border-l-2 border-gray-100 space-y-6">
          {comment.replies.map((reply: Comment) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUser={currentUser}
              onVote={onVote}
            />
          ))}
        </div>
      )}
    </div>
  );
}