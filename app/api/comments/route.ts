import { prisma } from "@/lib/prisma";
import { NextResponse } from 'next/server';

export async function GET(){
    const comments = await prisma.comment.findMany({
        where: { parentId: null},
        include:{
            author:{select:{id:true, name:true,image:true}},
            replies:{
                include:{
                    author:{select:{id:true, name:true,image:true}},
                    replies:{
                        include:{
                            author:{select:{id:true, name:true,image:true}}
                        }
                    }
                }
                ,
                orderBy:{createdAt:"asc"}
            }
        }
        ,orderBy:{createdAt:"desc"}
    });
    return NextResponse.json(comments,{status:200});
}