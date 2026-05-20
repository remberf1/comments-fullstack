import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import CommentSection from "./components/CommentSection";

export default async function Home() {
  const session = await auth();

  // If not logged in, show sign-in page
  if (!session?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-grey-800 mb-4">
            Interactive Comments Section
          </h1>
          <p className="text-grey-500 mb-6">🔴 Please sign in to view and participate in discussions</p>
          <a
            href="/api/auth/signin"
            className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:opacity-80 transition-opacity"
          >
            Sign in with GitHub
          </a>
        </div>
      </div>
    );
  }

  // Fetch comments with nested replies
  const comments = await prisma.comment.findMany({
    where: { parentId: null },
    include: {
      author: {
        select: { id: true, name: true, image: true },
      },
      replies: {
        include: {
          author: {
            select: { id: true, name: true, image: true },
          },
          replies: {
            include: {
              author: {
                select: { id: true, name: true, image: true },
              },
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Convert dates to serializable format
  const serializedComments = JSON.parse(JSON.stringify(comments));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-grey-100">
        <h1 className="text-2xl font-bold text-grey-800">
          Interactive Comments Section
        </h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <img
              src={session.user.image!}
              width="40"
              height="40"
              className="rounded-full"
              alt={session.user.name!}
            />
            <span className="font-medium text-grey-800">
              {session.user.name}
            </span>
          </div>
          <form action="/api/auth/signout" method="GET">
            <button
              type="submit"
              className="px-4 py-2 text-sm text-pink-400 hover:bg-grey-50 rounded-lg transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      <CommentSection
        initialComments={serializedComments}
        currentUser={session.user}
      />
    </div>
  );
}