import request from "supertest";
import sinon from 'sinon';
import * as chai from 'chai';
const expect = chai.expect;
import { DB } from "../db/db.mjs";
import app from "../server.js"

describe("GET api/countries/:country/:year ", () => {
  let connectStub, setColStub, findStub;

  beforeEach(() => {
    // Stub the DB instance & methods used by the router
    connectStub = sinon.stub(DB.prototype, 'connect').resolves();
    setColStub = sinon.stub(DB.prototype, 'setCollection').resolves();
    findStub = sinon.stub(DB.prototype, 'findByCountryYear');
  });
  
  afterEach(() => {
    sinon.restore();
  });

  it('returns 200 and the expected JSON shape', async () => {
    // Fake DB result
    findStub.resolves({
      country: 'Afghanistan',
      year: 2000,
      co2: 1.047,
      co2_per_capita: 0.26,
      life_expectancy: 55.3,
    });

    const res = await request(app).get('/api/countries/Afghanistan/2000');
    expect(res.status).to.equal(200);
    expect(res.body.success).to.equal(true);
    expect(res.body.data).to.include({
      country: 'Afghanistan',
      year: 2000,
      co2: 1.047,
      life_expectancy: 55.3,
    });
  });

  it('returns 404 when no doc is found', async () => {
    findStub.resolves(null);

    const res = await request(app).get('/api/countries/Afghanistan/1999');
    expect(res.status).to.equal(404);
    expect(res.body.success).to.equal(false);
  });

  it('returns 500 on DB error', async () => {
    findStub.rejects(new Error('DB down'));

    const res = await request(app).get('/api/countries/Afghanistan/2000');
    expect(res.status).to.equal(500);
    expect(res.body.error).to.equal('Internal Server Error');
  });
});
