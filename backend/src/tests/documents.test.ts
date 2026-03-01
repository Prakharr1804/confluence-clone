import request from 'supertest';
import { app } from '../app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
let token = '';

beforeAll(async () => {
  await prisma.document.deleteMany();
  await prisma.user.deleteMany();

  const res = await request(app)
    .post('/api/auth/register')
    .send({
      email: 'docuser@example.com',
      password: 'password123',
      name: 'Doc User'
    });

  token = res.body.token;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Document Management API', () => {
  let docId = '';

  it('should create a new root document', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Root Doc'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('title', 'Root Doc');
    expect(res.body).toHaveProperty('parentId', null);
    docId = res.body.id;
  });

  it('should create a child document nested under the root document', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Child Doc',
        parentId: docId
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('title', 'Child Doc');
    expect(res.body).toHaveProperty('parentId', docId);
  });

  it('should fetch the document tree', async () => {
    const res = await request(app)
      .get('/api/documents')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBeTruthy();
    const rootDoc = res.body.find((d: any) => d.id === docId);
    expect(rootDoc).toBeDefined();
    expect(rootDoc.children.length).toBeGreaterThan(0);
    expect(rootDoc.children[0]).toHaveProperty('title', 'Child Doc');
  });

  it('should update document title', async () => {
    const res = await request(app)
      .put(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Updated Root Doc'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('title', 'Updated Root Doc');
  });
});
