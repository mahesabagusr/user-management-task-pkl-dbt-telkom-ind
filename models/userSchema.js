const joi = require('joi')
const regex = /^(?=.*[a-z])(?=.*[A-Z])/

const userSchema = joi.object().keys({
    username: joi.string().required().messages({
        'string.empty': 'Harap isi Username'
    }),
    namaLengkap: joi.string().required().messages({
        'string.empty': 'Harap isi Nama Lengkap'
    }),
    email: joi.string().email().required().messages({
        'string.empty': 'Harap isi Email',

    }),
    password: joi.string().min(6).regex(regex).required().messages({
        'string.empty': 'Harap isi Password',
        'string.min': 'Harap isi password minimal 6 karakter ',
    })
});

const passwordSchema = joi.object().keys({
    password: joi.string().required().messages({
        'string.empty': 'Harap isi Password Lama Kamu',
    }),
    newPassword: joi.string().min(6).regex(regex).required().messages({
        'string.empty': 'Harap isi Password Baru Kamu',
        'string.min': 'Harap isi password minimal 6 karakter ',
        "string.pattern.base": "Harap isi minimal 1 huruf Besar"
    }),
    confirmPassword: joi.string().min(6).regex(regex).valid(joi.ref("newPassword")).required().messages({
        'string.empty': 'Harap isi Konfirmasi Password Kamu',
        'string.min': 'Harap isi password minimal 6 karakter ',
        'any.only': 'Password Konfirmasi Tidak cocok '
    })

});

const namaLengkapShema = joi.object().keys({
    namaLengkap: joi.string().required().messages({
        'string.empty': 'Harap isi nama Lengkap Baru Kamu'
    })
});

const otpSchema = joi.object().keys({
    otp: joi.string().required().messages({
        'string.empty': 'Harap isi Kode OTP Kamu'
    }),
    email: joi.string().email().required().messages({
        'string.empty': 'Harap isi Email',

    }),
});

module.exports = {
    userSchema, passwordSchema, namaLengkapShema, otpSchema
}