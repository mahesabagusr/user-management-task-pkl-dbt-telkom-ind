const chai = require('chai');
const sinon = require('sinon');
const expect = chai.expect;
const store = require('store');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const { sendMail, generateOtp } = require('../../src/helpers/sendEmail');

describe('Generate OTP Tests', () => {

    afterEach(() => {
        sinon.restore()
    })

    it('should generate OTP', async () => {
        sinon.stub(crypto, 'randomInt').returns(12345);
        sinon.stub(Date, 'now').returns(Date.now())

        const result = await generateOtp()

        expect(result).to.deep.equal({
            otp: '12345',
            expirationTime: Date.now() + 3600000
        })
    })
})

describe('sendMail API Tests', () => {

    afterEach(() => {
        sinon.restore()
    });

    it('Should return success if email was sent', async () => {
        const transporterStub = sinon.stub(nodemailer, 'createTransport').returns({
            sendMail: sinon.stub().resolves('Mail Sent Successfully')
        })

        const email = 'mahesatesting@gmail.com'
        const otp = '12345'

        const result = await sendMail(email, otp)
        const transporterBody = transporterStub.firstCall.args[0]

        expect(result).to.have.equal('Mail Sent Successfully');
        expect(transporterStub.calledOnce).to.be.true
        expect(transporterBody).to.deep.equal({
            service: 'gmail',
            auth: {
                user: process.env.GMAIL_MAIL,
                pass: process.env.GMAIL_PASS
            }
        });

        const sendMailStub = transporterStub.firstCall.returnValue.sendMail;
        const sendMailBody = sendMailStub.firstCall.args[0]

        expect(sendMailBody).to.deep.equal({
            from: process.env.GMAIL_MAIL,
            to: email,
            subject: 'Email OTP Verification',
            text: `Your OTP Verification: ${otp}`
        });
        
    });
})