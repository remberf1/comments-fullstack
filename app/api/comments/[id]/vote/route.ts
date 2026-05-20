import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  console.log("=== VOTE ENDPOINT STARTED ===");

  const session = await auth();
  console.log("Session:", session);

  const dbUser = await prisma.user.findUnique({
    where: { email: session?.user?.email || undefined },
  });

  const user = dbUser?.id;
  console.log("User ID:", user);

  if (!user)
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id: commentId } = await params;
  const { value } = await request.json();
  if (value !== 1 && value !== -1) {
    return NextResponse.json(
      { message: "Invalid vote value" },
      { status: 400 },
    );
  }
  try {
    const existingVote = await prisma.vote.findFirst({
      where: { userId: user, commentId },
    });
    let votechange = 0;
    let userVoteValue: number | null = null;
    let shouldCreate = false;
    let shouldDelete = false;
    let shouldUpdate = false;

    if (!existingVote) {
      shouldCreate = true;
      votechange = value;
      userVoteValue = value;
    } else if (existingVote.value === value) {
      shouldDelete = true;
      votechange = -value;
      userVoteValue = null;
    } else {
      shouldUpdate = true;
      votechange = value - existingVote.value;
      userVoteValue = value;
    }

    try {
      const result = await prisma.$transaction(async (tx) => {
        if (shouldCreate) {
          await tx.vote.create({
            data: { userId: user, commentId, value },
          });
        }
        if (shouldDelete) {
          await tx.vote.deleteMany({
            where: { userId: user, commentId },
          });
        }
        if (shouldUpdate) {
          await tx.vote.updateMany({
            where: { userId: user, commentId },
            data: { value },
          });
        }
        const updatedComment = await tx.comment.update({
          where: { id: commentId },
          data: { score: { increment: votechange } },
        });
        return { newScore: updatedComment.score };
      });

      return NextResponse.json({
        success: true,
        newScore: result.newScore,
        userVote: userVoteValue,
      });
    } catch (error) {
      console.error("Error updating vote:", error);
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 },
      );
    }
  } catch (error) {
    console.error("Error checking existing vote:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
