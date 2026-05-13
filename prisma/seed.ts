import path from 'path';
import fs   from 'fs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function parseRelativeDate(relativeString: string): Date {
  const parts = relativeString.split(' ');
  let   multiplier = 0;

  switch (parts[1]) {
    case 'month':
    case 'months':
        multiplier = 30;
        break;
    case 'week':
    case 'weeks':
        multiplier = 7;
        break;
    case 'day':
    case 'days':
        multiplier = 1;
        break;
  }
  const daysToSubtract = parseInt(parts[0]) * multiplier;

  const resultDate = new Date();

  resultDate.setDate(resultDate.getDate() - daysToSubtract);

  return resultDate;
  
}


type JsonUser = {
  username: string;
  image: {
    png: string;
    webp: string;
  };
};

fs.readFile("prisma/data.json", "utf8",async (err,data) => {
    if (err) throw err;
    console.log(data.toString());
    const jsondata = JSON.parse(data)
    console.log(jsondata.currentUser.username);
console.log(`Found ${jsondata.comments.length} top-level comments`);

const userMap = new Map<string, JsonUser>();
for (const comment of jsondata.comments) {
    userMap.set(comment.user.username, comment.user)
    if(comment.replies) {
        for (const reply of comment.replies) {
            userMap.set(reply.user.username, reply.user)
        }
    }
}
console.log(userMap);
const userIdMap = new Map<string, string>();
for (const [username, userData] of userMap.entries()){
    const upsertUser = await prisma.user.upsert({
  where: { email: `${username}@email.com` },
  update: {},
  create: { name: username, 
    image: userData.image.png,
    email: `${username}@email.com` },
});
    userIdMap.set(username, upsertUser.id);
    console.log(`Mapped username ${username} to user ID ${upsertUser.id}`);
}
        const commentIdMap = new Map<string, string>();
        for(const comment of jsondata.comments) {
            const createdComment = await prisma.comment.create({
                data: {
                    content: comment.content,
                    score: comment.score,
                    createdAt: parseRelativeDate(comment.createdAt),
                    authorId: userIdMap.get(comment.user.username),
                    parentId: null,
                }
            });
            commentIdMap.set(String(comment.id), createdComment.id);
            console.log(`Created comment with ID ${createdComment.id} for original comment ID ${comment.id}`);
            }
            // Reply insertion loop (add this)
            for(const comment of jsondata.comments) {
                if (comment.replies && comment.replies.length > 0) {
                    for (const reply of comment.replies) {
                        const parentId = commentIdMap.get(String(comment.id));
                        if (!parentId) {
                            console.error(`Parent not found for reply to comment ${comment.id}`);
                            continue;
                        }
                        
                        await prisma.comment.create({
                            data: {
                                content: reply.content,
                                score: reply.score,
                                createdAt: parseRelativeDate(reply.createdAt),
                                authorId: userIdMap.get(reply.user.username),
                                parentId: parentId,
                            }
                        });
                    }
                }
            }
    
}
)
