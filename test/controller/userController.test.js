const chai = require('chai');
const sinon = require('sinon');
const expect = chai.expect;
const store = require('store');
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { faker } = require('@faker-js/faker')
const jwtConfig = require('../../src/middlewares/jwt')
const { homeStart, getUser, userRegister, userLogin, updateNamaLengkap, updatePassword, userLogout, getHistory } = require('../../src/controller/userController');
const { userSchema, loginSchema, namaLengkapShema, passwordSchema } = require('../../src/models/userSchema');
const {loginMock, getUserMock, getRiwayatMock} = require('../mock/userController.mock')
const sequelize = require('../../src/dbconfig/Db');
const userContoller = require('../../src/controller/userController');
const sendEmail = require('../../src/helpers/sendEmail');

describe('HomeStart API Tests', () => {
    let res, req
    beforeEach(() => {
        req = {};
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy(),
        };
    });
    afterEach(() => { sinon.restore(); });

    it('HomeStart API Tests', async () => {
        await homeStart(req, res)
        const url = process.env.EXPRESS_PORT
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('success');
        expect(responseBody).to.have.property('message').eq(`Server Started at : ${url}`);
    })
})

describe('Register API Tests', () => {
    let res, req

    beforeEach(() => {
        req = {
            body: {
                username: 'mahes',
                namaLengkap: 'Mahesa Bagus',
                email: 'mahestesting@gmail.com',
                password: 'Password123',
            },
        };
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy(),
        };
    });


    afterEach(() => {
        sinon.restore();
    });

    it('should return success if successfully register a user', async () => {

        sinon.stub(userSchema, 'validate').returns({ error: null, value: {} });

        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).resolves([[{ cnt: 0 }]]);
        queryStub.onCall(1).resolves([[{ cnt: 0 }]]);

        sinon.stub(sendEmail, 'generateOtp').resolves({ otp: '123456', expirationTime: Date.now() + 60000 });
        sinon.stub(sendEmail, 'sendMail').resolves(true);
        sinon.stub(bcrypt, 'hash').resolves('hashedPassword');

        await userRegister(req, res);
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('success');
        expect(responseBody).to.have.property('message').eq('Register Berhasil, Cek Email Kamu untuk melihat verifikasi kode OTP kamu');

    });

    it('should fail if email exist', async () => {
        sinon.stub(userSchema, 'validate').returns({ error: null, value: {} });

        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).resolves([[{ cnt: 1 }]]);
        queryStub.onCall(1).resolves([[{ cnt: 0 }]]);

        sinon.stub(sendEmail, 'generateOtp').resolves({ otp: '123456', expirationTime: Date.now() + 60000 });
        sinon.stub(sendEmail, 'sendMail').resolves(true);
        sinon.stub(bcrypt, 'hash').resolves('hashedPassword');

        await userRegister(req, res);
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(409)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal menambahkan Users, Email sudah ada');

    });

    it('should fail if username exist', async () => {
        sinon.stub(userSchema, 'validate').returns({ error: null, value: {} });

        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).resolves([[{ cnt: 0 }]]);
        queryStub.onCall(1).resolves([[{ cnt: 1 }]]);

        sinon.stub(sendEmail, 'generateOtp').resolves({ otp: '123456', expirationTime: Date.now() + 60000 });
        sinon.stub(sendEmail, 'sendMail').resolves(true);
        sinon.stub(bcrypt, 'hash').resolves('hashedPassword');

        await userRegister(req, res);
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(409)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal menambahkan Users, Username sudah ada');

    });

    it('should fail if username empty', async () => {
        sinon.stub(userSchema, 'validate').returns({ error: { message: 'Harap isi Username' }, value: null });

        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).resolves([[{ cnt: 0 }]]);
        queryStub.onCall(1).resolves([[{ cnt: 0 }]]);

        sinon.stub(sendEmail, 'generateOtp').resolves({ otp: '123456', expirationTime: Date.now() + 60000 });
        sinon.stub(sendEmail, 'sendMail').resolves(true);
        sinon.stub(bcrypt, 'hash').resolves('hashedPassword');
        sinon.stub(store, 'set');

        await userRegister(req, res);
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal menambahkan Users, Harap isi Username');

    });

    it('should fail if namaLengkap empty', async () => {
        sinon.stub(userSchema, 'validate').returns({ error: { message: 'Harap isi Nama Lengkap' }, value: null });

        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).resolves([[{ cnt: 0 }]]);
        queryStub.onCall(1).resolves([[{ cnt: 0 }]]);

        sinon.stub(sendEmail, 'generateOtp').resolves({ otp: '123456', expirationTime: Date.now() + 60000 });
        sinon.stub(sendEmail, 'sendMail').resolves(true);
        sinon.stub(bcrypt, 'hash').resolves('hashedPassword');
        sinon.stub(store, 'set');

        await userRegister(req, res);
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal menambahkan Users, Harap isi Nama Lengkap');

    });

    it('should fail if email empty', async () => {
        sinon.stub(userSchema, 'validate').returns({ error: { message: 'Harap isi Email' }, value: null });

        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).resolves([[{ cnt: 0 }]]);
        queryStub.onCall(1).resolves([[{ cnt: 0 }]]);

        sinon.stub(sendEmail, 'generateOtp').resolves({ otp: '123456', expirationTime: Date.now() + 60000 });
        sinon.stub(sendEmail, 'sendMail').resolves(true);
        sinon.stub(bcrypt, 'hash').resolves('hashedPassword');
        sinon.stub(store, 'set');

        await userRegister(req, res);
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal menambahkan Users, Harap isi Email');

    });

    it('should fail if password empty', async () => {
        sinon.stub(userSchema, 'validate').returns({ error: { message: 'Harap isi Password' }, value: null });

        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).resolves([[{ cnt: 0 }]]);
        queryStub.onCall(1).resolves([[{ cnt: 0 }]]);

        sinon.stub(sendEmail, 'generateOtp').resolves({ otp: '123456', expirationTime: Date.now() + 60000 });
        sinon.stub(sendEmail, 'sendMail').resolves(true);
        sinon.stub(bcrypt, 'hash').resolves('hashedPassword');
        sinon.stub(store, 'set');

        await userRegister(req, res);
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal menambahkan Users, Harap isi Password');

    });
});

describe('UserLogin API Tests', async () => {
    let res, req
    beforeEach(() => {
        req = {
            body: {
                username: 'mahes',
                email: 'mahesatesting@gmail.com',
                password: 'Password123'
            }
        }
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy()
        }
    });

    afterEach(() => { sinon.restore() })

    it('should fail validate was failed', async () => {
        sinon.stub(loginSchema, 'validate').returns({ error: { message: 'Harap isi Username' }, value: {} });

        await userLogin(req, res);
        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Login, Harap isi Username');
    });

    it('should fail if username or email is incorrect', async () => {
        sinon.stub(loginSchema, 'validate').returns({ error: null, value: {} });
        sinon.stub(sequelize, 'query').resolves([[]]);

        await userLogin(req, res);
        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(403)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Login, Username atau email salah');
    });

    it('should fail if password was wrong', async () => {
        sinon.stub(loginSchema, 'validate').returns({ error: null, value: {} });
        sinon.stub(sequelize, 'query').resolves([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'hashpass',
            verified: false
        }]]);
        sinon.stub(bcrypt, 'compare').resolves(false)

        await userLogin(req, res);
        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(403)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Login, Password salah');
    });

    it('should fail if account unverified', async () => {
        sinon.stub(loginSchema, 'validate').returns({ error: null, value: {} });
        sinon.stub(sequelize, 'query').resolves([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'hashpass',
            verified: false
        }]]);
        sinon.stub(bcrypt, 'compare').resolves(true)


        await userLogin(req, res);
        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(401)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Login, Email Belum Diverifikasi');
    });

    it('should success if Login was successfull', async () => {
        sinon.stub(loginSchema, 'validate').returns({ error: null, value: {} });
        const queryStub = sinon.stub(sequelize, 'query')
        queryStub.onCall(0).returns([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'hashpass',
            signature: 'signature',
            verified: true
        }]]);
        queryStub.onCall(1).returns([loginMock])

        sinon.stub(bcrypt, 'compare').resolves(true)
        sinon.stub(jwtConfig, 'createToken');

        await userLogin(req, res);
        const responseBody = res.json.firstCall.args[0];
        const jwtToken = JSON.stringify(responseBody.data.jwt) 
        store.set('jwtToken', jwtToken)
        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('success');
        expect(responseBody).to.have.property('message').eq('Login Berhasil');
        expect(responseBody).to.have.property('data').to.includes({
            username: loginMock.username,
            namaLengkap: loginMock.namaLengkap,
            email: loginMock.email,
            jwt: JSON.parse(jwtToken)
        })
    });
});

describe('getUser API Tests', () => {
    let req, res, jwtToken
    beforeEach(() => {
        jwtToken = store.get('jwtToken');
        req = {
            headers: {
                authorization: 'Bearer ' + jwtToken
            }
        }
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy()
        }
    });

    afterEach(() => {
        sinon.restore()
    })

    it('should fail if jwt was wrong', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(jwt, 'verify').resolves({ id: 1, signature: 'signature' })
        sinon.stub(sequelize, 'query').returns([[]])

        await getUser(req, res)
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Get Users, Akun Telah Logout');
    });

    it('should fail if token invalid', async () => {

        sinon.stub(jwtConfig, 'validateToken').returns(false);

        await getUser(req, res)
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(500)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Get Users, invalid token');
    });

    it('should success if get user successfull', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(jwt, 'verify').resolves({ id: 1, signature: 'signature' })
        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).returns([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'hashpass',
            verified: true,
            createdAt: 1692719027616
        }]])
        queryStub.onCall(1).returns([[getUserMock]])

        await getUser(req, res)
        const responseBody = res.json.firstCall.args[0];

        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('success');
        expect(responseBody).to.have.property('message').eq('data berhasil ditemukan');
        expect(responseBody).to.have.property('data').to.includes(getUserMock);
    });
});

describe('UpdateNamaLengkap API tests', () => {
    let req, res, jwtToken
    beforeEach(() => {
        jwtToken = store.get('jwtToken');
        req = {
            headers: {
                authorization: 'Bearer ' + jwtToken
            },
            body: {
                namaLengkap: "Mahesa Bagus"
            }

        }
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy()
        }
    });

    afterEach(() => { sinon.restore(); });

    it('should return fail if validate fails', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(namaLengkapShema, 'validate').returns({ error: { message: 'Harap isi nama Lengkap' }, value: null })


        await updateNamaLengkap(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Update Nama Lengkap, Harap isi nama Lengkap')

    });

    it('should return fail if token invalid', async () => {

        sinon.stub(namaLengkapShema, 'validate').returns({ error: null, value: {} })
        sinon.stub(jwtConfig, 'validateToken').returns(false);

        await updateNamaLengkap(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(500)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Update Nama Lengkap, invalid token')

    })

    it('should return fail if account was logout', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(namaLengkapShema, 'validate').returns({ error: null, value: {} })
        sinon.stub(jwt, 'verify').resolves({ id: 1, signature: 'signature' })
        sinon.stub(sequelize, 'query').returns([[]])

        await updateNamaLengkap(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Update Nama Lengkap, Akun Telah Logout')
    })

    it('should return fail if new fullname === old fullname', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(namaLengkapShema, 'validate').returns({ error: null, value: {} })
        sinon.stub(jwt, 'verify').resolves({ id: 1, signature: 'signature' })
        sinon.stub(sequelize, 'query').returns([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'hashpass',
            verified: true
        }]])


        await updateNamaLengkap(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Update Nama Lengkap, Nama Lengkap Lama dan baru sama')
    });

    it('should return success if updateNamaLengkap was successfull', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(namaLengkapShema, 'validate').returns({ error: null, value: {} })
        sinon.stub(jwt, 'verify').resolves({ id: 1, signature: 'signature' })

        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).returns([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Baru',
            email: 'mahesatesting@gmail.com',
            password: 'hashpass',
            verified: true
        }]])
        queryStub.onCall(1).returns(['metadata'])


        await updateNamaLengkap(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('success');
        expect(responseBody).to.have.property('message').eq('data berhasil Di Update')
        expect(responseBody).to.have.property('data').eq('metadata')
    })
});

describe('updatePassword API Tests', () => {
    let req, res, jwtToken
    beforeEach(() => {
        jwtToken = store.get('jwtToken');
        req = {
            headers: {
                authorization: 'Bearer ' + jwtToken
            },
            body: {
                password: 'Hashpass',
                newPassword: 'Hasspass1',
                confirmPassword: 'Hashpass1'
            }

        }
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy()
        }
    });

    afterEach(() => {
        sinon.restore()
    })

    it('should return fail if validate was failed', async () => {

        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(passwordSchema, 'validate').returns({ error: { message: 'Harap isi Password' }, value: null })


        await updatePassword(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Update Password, Harap isi Password')


    });

    it('should return fail if token was invalid', async () => {

        sinon.stub(jwtConfig, 'validateToken').returns(false);
        sinon.stub(passwordSchema, 'validate').returns({ error: null, value: {} })


        await updatePassword(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(500)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Update Password, invalid token')
    });

    it('should return fail if account was Logout', async () => {

        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(passwordSchema, 'validate').returns({ error: null, value: {} })
        sinon.stub(jwt, 'verify').resolves({ id: 1, signature: 'signature' })
        sinon.stub(sequelize, 'query').returns([[]])

        await updatePassword(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Update Password, Akun Telah Logout')

    });

    it('should return fail if password Wrong', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(passwordSchema, 'validate').returns({ error: null, value: {} })
        sinon.stub(jwt, 'verify').returns({ id: 1, signature: 'signature' })
        sinon.stub(sequelize, 'query').returns([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'Hashpass',
            signature: 'signature',
            verified: true
        }]])
        sinon.stub(bcrypt, 'compare').resolves(false)

        await updatePassword(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Update Password, Password yang anda masukkan salah')

    });

    it('should return fail if newPassword === password', async () => {
        req = {
            headers: {
                authorization: 'Bearer ' + jwtToken
            },

            body: {
                password: 'Hashpass',
                newPassword: 'Hashpass',
                confirmPassword: 'Hashpass'
            }

        }
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(passwordSchema, 'validate').returns({ error: null, value: {} })
        sinon.stub(jwt, 'verify').returns({ id: 1, signature: 'signature' })
        sinon.stub(sequelize, 'query').returns([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'Hashpass',
            signature: 'signature',
            verified: true
        }]])
        sinon.stub(bcrypt, 'compare').resolves(true)

        await updatePassword(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Update Password, Password baru dan Password lama anda sama')

    });

    it('should return success if update was Successfull', async () => {

        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(passwordSchema, 'validate').returns({ error: null, value: {} })
        sinon.stub(jwt, 'verify').returns({ id: 1, signature: 'signature' })

        const queryStub = sinon.stub(sequelize, 'query');
        queryStub.onCall(0).returns([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'Hashpass3',
            signature: 'signature',
            verified: true
        }]]);
        queryStub.onCall(1).returns(['metadata'])

        sinon.stub(bcrypt, 'compare').resolves(true)


        await updatePassword(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('success');
        expect(responseBody).to.have.property('message').eq('data berhasil Di Update')
        expect(responseBody).to.have.property('metadata').eq('metadata')
    });
});

describe('Logout Api Tests', () => {
    let req, res, jwtToken
    beforeEach(() => {
        jwtToken = store.get('jwtToken');
        req = {
            headers: {
                authorization: 'Bearer ' + jwtToken
            },
        }
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy()
        }
    });

    afterEach(() => {
        sinon.restore()
    });

    it('should return fail if token is invalid', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(false);

        await userLogout(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(500)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Logout, invalid token')

    });

    it('should return fail if user already logout', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(jwt, 'verify').returns({ id: 1, signature: 'signature' })
        sinon.stub(sequelize, 'query').returns([[]])

        await userLogout(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Logout, Akun Telah Logout')

    });

    it('should return success if Logout was successfully', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(jwt, 'verify').returns({ id: 1, signature: 'signature' })
        sinon.stub(sequelize, 'query').returns([[{
            id: 1,
            username: 'mahes',
            namaLengkap: 'Mahesa Bagus',
            email: 'mahesatesting@gmail.com',
            password: 'Hashpass3',
            signature: 'signature',
            verified: true
        }]])

        await userLogout(req, res)

        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('success');
        expect(responseBody).to.have.property('message').eq('Berhasil Logout, JWT token berhasil di revoke')

    });
});

describe('getHistory API Tests', () => {
    let req, res, jwtToken
    beforeEach(() => {
        jwtToken = store.get('jwtToken');
        req = {
            headers: {
                authorization: 'Bearer ' + jwtToken
            },
        }
        res = {
            status: sinon.stub().returnsThis(),
            json: sinon.spy()
        }
    });

    afterEach(() => {
        sinon.restore()
    });

    it('should retrun fail if token is not valid', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(false);

        await getHistory(req, res);
        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(500)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('fail');
        expect(responseBody).to.have.property('message').eq('Gagal Get Riwayat, invalid token')
    });

    it('should return success if get riwayat successfully', async () => {
        sinon.stub(jwtConfig, 'validateToken').returns(true);
        sinon.stub(jwt, 'verify').returns(true);
        sinon.stub(sequelize, 'query').returns([[getRiwayatMock]])

        await getHistory(req, res);
        const responseBody = res.json.firstCall.args[0];
        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledOnce).to.be.true;
        expect(responseBody).to.be.a('object');
        expect(responseBody).to.have.property('status').eq('success');
        expect(responseBody).to.have.property('message').eq('Berhasil Get Riwayat')
        expect(responseBody).to.have.property('data').to.includes(getRiwayatMock)
    })
})

