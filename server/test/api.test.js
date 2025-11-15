const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

describe('Bus Ticket Booking API', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  });
  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'testuser@example.com', password: 'test123', role: 'customer' });
    expect(res.statusCode).toBe(201);
    expect(res.body.message).toBe('User registered successfully');
  });

  it('should login and return a token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'testuser@example.com', password: 'test123' });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  // Add more tests for bus, trip, booking, ticket, etc.
});
