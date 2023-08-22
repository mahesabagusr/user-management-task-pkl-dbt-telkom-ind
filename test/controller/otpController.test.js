const chai = require('chai');
const sinon = require('sinon');
const expect = chai.expect;
const store = require('store');
const sequelize = require('../../src/dbconfig/Db');
const { sendMail, generateOtp } = require('../../src/helpers/sendEmail');
const { verifyOtp } = require('../../src/controller/otpController');
const { otpSchema } = require('../../src/models/userSchema')

describe('VerifyOtp API Tests', () => {
    let req, res, validateStub, storeStub, queryStub
    beforeEach(() => {
        req = {
            body: {
                email: 'mahesatesting@gmail.com',
                otp: '12345'
            }
        }
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy()
        }
        validateStub = sinon.stub(otpSchema, 'validate')
        storeStub = sinon.stub(store, 'get')
        queryStub = sinon.stub(sequelize, 'query')
    })
    afterEach(() => {
        sinon.restore();
    })

    it('should return success if verifyOtp is was success', async () => {
        const user = {
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'Password',
            signature: 'awda',
            otp: '12345',
            expirationTime: Date.now() + 10000
        }
        validateStub.returns({ error: null, value: {} })
        storeStub.returns(user)
        queryStub.resolves([])


        await verifyOtp(req, res)
        const responseBody = res.json.firstCall.args[0]

        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.have.property('status').eq('success')
        expect(responseBody).to.have.property('message').eq('Verifikasi Berhasil, Silakkan masuk ke Menu Login')
    });

    it('should return fail if email is empty', async () => {

        validateStub.returns({ error: { message: 'Harap isi Email' }, value: null })
        storeStub.returns()
        queryStub.resolves([])

        await verifyOtp(req, res)
        const responseBody = res.json.firstCall.args[0]

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Verifikasi Gagal, Harap isi Email');
    });

    it('should return fail if otp is empty', async () => {

        validateStub.returns({ error: { message: 'Harap isi Kode OTP' }, value: null })
        storeStub.returns()
        queryStub.resolves([])

        await verifyOtp(req, res)
        const responseBody = res.json.firstCall.args[0]

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Verifikasi Gagal, Harap isi Kode OTP');
    })

    it('should return fail if Email not valid', async () => {

        validateStub.returns({ error: null, value: {} })
        storeStub.returns({ email: 'email2@gmail.com' })
        queryStub.resolves([])

        await verifyOtp(req, res)
        const responseBody = res.json.firstCall.args[0]

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Verifikasi Gagal, Email tidak ditemukan');
    });

    it('should return fail if Otp Code not valid', async () => {

        validateStub.returns({ error: null, value: {} })
        storeStub.returns({ email: 'mahesatesting@gmail.com', otp: '12346' })
        queryStub.resolves([])

        await verifyOtp(req, res)
        const responseBody = res.json.firstCall.args[0]

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Verifikasi Gagal, Kode OTP Salah');
    });

    it('should return fail if Email not valid', async () => {

        validateStub.returns({ error: null, value: { email: 'email1@gmail.com' } })
        storeStub.returns()
        queryStub.resolves([])

        await verifyOtp(req, res)
        const responseBody = res.json.firstCall.args[0]

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Verifikasi Gagal, data tidak ada');
    });

    it('should return fail if otp was expired', async () => {

        validateStub.returns({ error: null, value: {} })
        storeStub.returns({email: 'mahesatesting@gmail.com', otp: '12345', expirationTime: Date.now() - 1000})
        queryStub.resolves([])

        await verifyOtp(req, res)
        const responseBody = res.json.firstCall.args[0]

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Verifikasi Gagal, Kode OTP Kadaluarsa');
    });

})
