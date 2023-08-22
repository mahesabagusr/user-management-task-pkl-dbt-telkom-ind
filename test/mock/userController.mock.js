const store = require('store');

const loginMock = {
    username: 'mahes',
    namaLengkap: 'Mahesa Bagus',
    email: 'mahesatesting@gmail.com',
}

const getUserMock = {
    id: 1,
    username: 'mahes',
    email: 'mahesatesting@gmail.com',
    namaLengkap: 'Mahesa Bagus',
    status: 'verified',
    createdAt: 1692719027616,
}

const getRiwayatMock = [
    {
        activity: 'Logout',
        updatedAt: '2023-08-22T16:00:27.000Z'
    },
    {
        activity: 'Update Password',
        updatedAt: '2023-08-22T16:00:22.000Z'
    },
    {
        activity: 'Update Nama Lengkap',
        updatedAt: '2023-08-22T15:59:22.000Z'
    },
    {
        activity: 'Login',
        updatedAt: '2023-08-22T15:58:59.000Z'
    }
]



module.exports = { loginMock, getUserMock, getRiwayatMock } 