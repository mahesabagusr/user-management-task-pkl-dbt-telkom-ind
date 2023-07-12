const joi = require('@hapi/joi')
const regex = /^(?=.*[a-z])(?=.*[A-Z])/

const userSchema = joi.object().keys({
    username: joi.string().required().messages({
        'string.empty': `Harap isi Username`
    }),
    namaLengkap: joi.string().required().messages({
        'string.empty': `Harap isi Nama Lengkap`
    }),
    email: joi.string().required().messages({
        'string.empty': `Harap isi Email`,
        
    }),
    password: joi.string().min(6).regex(regex).required().messages({
        'string.empty': `Harap isi Password`,
        'string.min' : 'Harap isi password minimal 6 karakter '
    })
})

module.exports = {
    userSchema
}