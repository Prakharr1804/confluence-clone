import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createDocument = async (req: Request, res: Response) => {
  try {
    const { title, parentId } = req.body;
    const authorId = (req as any).user.id;

    const document = await prisma.document.create({
      data: {
        title,
        parentId,
        authorId,
      },
    });

    res.status(201).json(document);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create document' });
  }
};

export const getDocuments = async (req: Request, res: Response) => {
  try {
    // Instead of nested includes, fetch all and build tree in memory
    const allDocuments = await prisma.document.findMany({
      orderBy: { createdAt: 'asc' }
    });

    const docMap = new Map();
    const roots: any[] = [];

    // First pass to map
    allDocuments.forEach(doc => {
      docMap.set(doc.id, { ...doc, children: [] });
    });

    // Second pass to build tree
    allDocuments.forEach(doc => {
      if (doc.parentId) {
        const parent = docMap.get(doc.parentId);
        if (parent) {
          parent.children.push(docMap.get(doc.id));
        }
      } else {
        roots.push(docMap.get(doc.id));
      }
    });

    res.status(200).json(roots);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
};

export const updateDocument = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { title, content } = req.body;

    const document = await prisma.document.update({
      where: { id },
      data: {
        title,
        content,
      },
    });

    res.status(200).json(document);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update document' });
  }
};
