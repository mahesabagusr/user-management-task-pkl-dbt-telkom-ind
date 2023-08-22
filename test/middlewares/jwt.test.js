const chai = require('chai');
const sinon = require('sinon');
const expect = chai.expect;
const store = require('store');
const jwt = require('jsonwebtoken');
const { validateToken } = require('../../src/middlewares/jwt');


describe('validateToken API Tests', () => {

    beforeEach(() => {
        const jwtToken = store.get('jwtToken');
        req = {
            headers: {
                authorization: 'Bearer ' + jwtToken
            }
        };
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy(),
        };
        next = sinon.spy()
    });

    afterEach(() => {
        sinon.restore();
    })

    it('should return fail if token invalid', async () => {
        sinon.stub(jwt, 'verify').throws(new Error('invalid token'));

        await validateToken(req, res, next)
        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(next.called).to.be.false;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('invalid token')
    });

    it('should return success if valid', async () => {
        sinon.stub(jwt, 'verify').returns('token');

        await validateToken(req, res, next)
        expect(next.calledOnce).to.be.true;

    });
})
