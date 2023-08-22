// const assert = require('assert');
// const sequelize = require('../dbconfig/Db')
// const chai = require('chai');
// const store = require('store');
// const expect = chai.expect;
// const should = chai.should()
// const chaiHttp = require('chai-http');
// const { server } = require('../server/server');


// chai.use(chaiHttp);

// describe('Users API Tests', () => {

//   describe('Server Tests', () => {

//     it('Server should response StatusCode 200', (done) => {
//       chai.request(server)
//         .get('/hello')
//         .end((err, res) => {
//           res.should.have.status('200')
//           res.body.should.be.a('object')
//           done();
//         });
//     });
//   });

//   describe('Register API Test', () => {

//     it('should return success if user registration is Successful', (done) => {
//       chai.request(server)
//         .post('/register')
//         .send({
//           username: 'mahes',
//           namaLengkap: 'Mahesa Bagus',
//           password: 'Mahesa123',
//           email: 'mahesatesting@gmail.com'
//         })
//         .end((err, res) => {
//           res.should.have.status(200);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('success');
//           res.body.should.have.property('message').eq('Register Berhasil, Cek Email Kamu untuk melihat verifikasi kode OTP kamu');

//           done();
//         })
//     });

//     it('Verify OTP to continue', (done) => {

//       const data = store.get('data');
//       chai.request(server)
//         .post('/verify')
//         .send({ email: data.email, otp: data.otp })
//         .end((err, res) => {
//           res.should.have.status(200);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('success')
//           res.body.should.have.property('message').eq('Verifikasi Berhasil, Silakkan masuk ke Menu Login');
//           done()
//         })

//     });

//     it('should return fail if username empty', (done) => {
//       chai.request(server)
//         .post('/register')
//         .send({
//           username: '',
//           namaLengkap: 'Mahesa Bagusa',
//           password: 'Mahesa1233',
//           email: 'mahesatestingg@gmail.com'
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal menambahkan Users, Harap isi Username');

//           done();
//         })
//     });

//     it('should return fail if Nama Lengkap Empty', (done) => {
//       chai.request(server)
//         .post('/register')
//         .send({
//           username: 'mahes',
//           namaLengkap: '',
//           password: 'Mahesa1233',
//           email: 'mahesatestingg@gmail.com'
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal menambahkan Users, Harap isi Nama Lengkap');

//           done();
//         })
//     });

//     it('should return fail if password Empty', (done) => {
//       chai.request(server)
//         .post('/register')
//         .send({
//           username: 'mahes',
//           namaLengkap: 'Mahesa Bagus',
//           password: '',
//           email: 'mahesatestingg@gmail.com'
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal menambahkan Users, Harap isi Password');

//           done();
//         })
//     });

//     it('should return fail if password is no capital letter ', (done) => {
//       chai.request(server)
//         .post('/register')
//         .send({
//           username: 'mahes',
//           namaLengkap: 'Mahesa Bagus',
//           password: 'maheaaa',
//           email: 'mahesatestingg@gmail.com'
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal menambahkan Users, Harap Minimal satu huruf besar');

//           done();
//         })
//     });

//     it('should return fail if email Empty', (done) => {
//       chai.request(server)
//         .post('/register')
//         .send({
//           username: 'mahes',
//           namaLengkap: 'Mahesa Bagusa',
//           password: 'Mahesa1233',
//           email: ''
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal menambahkan Users, Harap isi Email');

//           done();
//         })
//     });

//     it('should return fail if email already exists', (done) => {
//       chai.request(server)
//         .post('/register')
//         .send({
//           username: 'mahesa',
//           namaLengkap: 'Mahesa Bagusa',
//           password: 'Mahesa1233',
//           email: 'mahesatesting@gmail.com'
//         })
//         .end((err, res) => {
//           res.should.have.status(409);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal menambahkan Users, Email sudah ada');

//           done();
//         })
//     });

//     it('should return fail if username already exists', (done) => {
//       chai.request(server)
//         .post('/register')
//         .send({
//           username: 'mahes',
//           namaLengkap: 'Mahesa Bagusa',
//           password: 'Mahesa1233',
//           email: 'mahesatestingg@gmail.com'
//         })
//         .end((err, res) => {
//           res.should.have.status(409);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal menambahkan Users, Username sudah ada');

//           done();
//         })
//     });

//   });

//   describe('Login API Tests', () => {

//     it('should return success if user Login is Successfull', (done) => {
//       chai.request(server)
//         .post('/login')
//         .send({
//           username: 'Mahes',
//           password: 'Mahesa123'
//         })
//         .end((err, res) => {
//           const token = store.get('token')
//           res.should.have.status(200);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('success');
//           res.body.should.have.property('message').eq('Login Berhasil');
//           res.body.should.have.property('data')
//             .that.includes({ username: 'mahes', namaLengkap: 'Mahesa Bagus', email: 'mahesatesting@gmail.com', jwt: token })

//           done();
//         })
//     });

//     it('should return success if user Login use email is Successfull', (done) => {
//       chai.request(server)
//         .post('/login')
//         .send({
//           email: 'mahesatesting@gmail.com',
//           password: 'Mahesa123'
//         })
//         .end((err, res) => {
//           const token = store.get('token')
//           res.should.have.status(200);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('success');
//           res.body.should.have.property('message').eq('Login Berhasil');
//           res.body.should.have.property('data')
//             .that.includes({ username: 'mahes', namaLengkap: 'Mahesa Bagus', email: 'mahesatesting@gmail.com', jwt: token })

//           done();
//         })
//     });

//     it('should return fail if user input a wrong password', (done) => {
//       chai.request(server)
//         .post('/login')
//         .send({
//           email: 'mahesatesting@gmail.com',
//           password: 'Mahes123'
//         })
//         .end((err, res) => {
//           res.should.have.status(403);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Login, Password salah');

//           done();
//         })
//     });

//     it('should return fail if user input a wrong email or username', (done) => {
//       chai.request(server)
//         .post('/login')
//         .send({
//           email: 'mahesatestingg@gmail.com',
//           password: 'Mahes123'
//         })
//         .end((err, res) => {
//           res.should.have.status(403);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Login, Username atau email salah');

//           done();
//         })
//     });

//     it('should return fail if email Empty', (done) => {
//       chai.request(server)
//         .post('/login')
//         .send({
//           email: '',
//           password: 'Mahesa123',
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Login, Harap isi Email');

//           done();
//         })
//     });

//     it('should return fail if username Empty', (done) => {
//       chai.request(server)
//         .post('/login')
//         .send({
//           username: '',
//           password: 'Mahesa123',
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Login, Harap isi Username');

//           done();
//         })
//     });


//   });

//   describe('Get User API Test', () => {

//     it('should return success if Get User is Successfull', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .get('/users')
//         .set({ "Authorization": `Bearer ${token}` })
//         .end((err, res) => {

//           res.should.have.status(200);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('success');
//           res.body.should.have.property('message').eq('data berhasil ditemukan');
//           res.body.should.have.property('data')
//             .that.includes.keys(['id', 'username', 'email', 'namaLengkap', 'createdAt', 'status'])
//           done()
//         })
//     });

//     it('should return fail if JWT Token was Empty', (done) => {
//       chai.request(server)
//         .get('/users')
//         .set({ "Authorization": `Bearer ` })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('jwt must be provided');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was expired', (done) => {
//       chai.request(server)
//         .get('/users')
//         .set({ "Authorization": `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTUwLCJzaWduYXR1cmUiOiJBWHdLSTkiLCJpYXQiOjE2OTE0NzE3MDQsImV4cCI6MTY5MTQ3NTMwNH0.VMXZFRo1YzoFbOPbzhlkdn5Ia3dvo_GnJIhfeHiUQNE` })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('jwt expired');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was wrong', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .get('/users')
//         .set({ "Authorization": `Bearer abc${token}` })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('invalid token');

//           done()
//         })
//     })
//   })

//   describe('Update NamaLengkap API Tests', () => {

//     it('should return success if Update NamaLengkap is Successfull', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changeFullname')
//         .set({ "Authorization": `Bearer ${token}` })
//         .send({
//           namaLengkap: 'Mahesa Bagus Raditya'
//         })
//         .end((err, res) => {
//           res.should.have.status(200);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('success');
//           res.body.should.have.property('message').eq('data berhasil Di Update');

//           done()
//         })
//     });

//     it('should return fail if namaLengkap same', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changeFullname')
//         .set({ "Authorization": `Bearer ${token}` })
//         .send({
//           namaLengkap: 'Mahesa Bagus Raditya'
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Update Nama Lengkap, Nama Lengkap Lama dan baru sama');

//           done()
//         })
//     });

//     it('should return fail if namaLengkap empty', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changeFullname')
//         .set({ "Authorization": `Bearer ${token}` })
//         .send({
//           namaLengkap: ''
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Update Nama Lengkap, Harap isi nama Lengkap Baru Kamu');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was Empty', (done) => {
//       chai.request(server)
//         .put('/users/changeFullname')
//         .set({ "Authorization": `Bearer ` })
//         .send({
//           namaLengkap: 'Mahesa Bagus Raditya'
//         })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('jwt must be provided');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was wrong', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changeFullname')
//         .set({ "Authorization": `Bearer abc${token}` })
//         .send({
//           namaLengkap: 'Mahesa Bagus Raditya'
//         })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('invalid token');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was expired', (done) => {
//       chai.request(server)
//         .put('/users/changeFullname')
//         .set({ "Authorization": `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTUwLCJzaWduYXR1cmUiOiJBWHdLSTkiLCJpYXQiOjE2OTE0NzE3MDQsImV4cCI6MTY5MTQ3NTMwNH0.VMXZFRo1YzoFbOPbzhlkdn5Ia3dvo_GnJIhfeHiUQNE` })
//         .send({
//           namaLengkap: 'Mahesa Bagus Raditya'
//         })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('jwt expired');

//           done()
//         })
//     });
//   });

//   describe('Update Password API Tests', () => {

//     it('should return success if Update password is Successfull', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changePassword')
//         .set({ "Authorization": `Bearer ${token}` })
//         .send({
//           password: 'Mahesa123',
//           newPassword: 'Mahes123',
//           confirmPassword: 'Mahes123'
//         })
//         .end((err, res) => {
//           res.should.have.status(200);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('success');
//           res.body.should.have.property('message').eq('data berhasil Di Update');

//           done()
//         })
//     });

//     it('should return fail if password wrong', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changePassword')
//         .set({ "Authorization": `Bearer ${token}` })
//         .send({
//           password: 'Mahesaa123',
//           newPassword: 'Mahes123',
//           confirmPassword: 'Mahes123'
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Update Password, Password yang anda masukkan salah');

//           done()
//         })
//     });

//     it('should return fail if newPassword !== confirmPassword', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changePassword')
//         .set({ "Authorization": `Bearer ${token}` })
//         .send({
//           password: 'Mahes123',
//           newPassword: 'Mahesaa123',
//           confirmPassword: 'Mahesa123'
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Update Password, Password Konfirmasi Tidak cocok');

//           done()
//         })
//     });

//     it('should return fail if password empty', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changePassword')
//         .set({ "Authorization": `Bearer ${token}` })
//         .send({
//           password: '',
//           newPassword: 'Mahesa123',
//           confirmPassword: 'Mahesa123'
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Update Password, Harap isi Password Lama Kamu');

//           done()
//         })
//     });

//     it('should return fail if newPassword was empty', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changePassword')
//         .set({ "Authorization": `Bearer ${token}` })
//         .send({
//           password: 'Mahes123',
//           newPassword: '',
//           confirmPassword: 'Mahesa123'
//         })
//         .end((err, res) => {
//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Update Password, Harap isi Password Baru Kamu');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was Empty', (done) => {
//       chai.request(server)
//         .put('/users/changePassword')
//         .set({ "Authorization": `Bearer ` })
//         .send({
//           password: 'Mahes123',
//           newPassword: 'Mahesa123',
//           confirmPassword: 'Mahesa123'
//         })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('jwt must be provided');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was wrong', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/changePassword')
//         .set({ "Authorization": `Bearer abc${token}` })
//         .send({
//           password: 'Mahes123',
//           newPassword: 'Mahesa123',
//           confirmPassword: 'Mahesa123'
//         })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('invalid token');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was expired', (done) => {
//       chai.request(server)
//         .put('/users/changePassword')
//         .set({ "Authorization": `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTUwLCJzaWduYXR1cmUiOiJBWHdLSTkiLCJpYXQiOjE2OTE0NzE3MDQsImV4cCI6MTY5MTQ3NTMwNH0.VMXZFRo1YzoFbOPbzhlkdn5Ia3dvo_GnJIhfeHiUQNE` })
//         .send({
//           password: 'Mahes123',
//           newPassword: 'Mahesa123',
//           confirmPassword: 'Mahesa123'
//         })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('jwt expired');

//           done()
//         })
//     });
//   });

//   describe('Logout API Tests', () => {

//     it('should return success if Logout was successful', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/logout')
//         .set({ "Authorization": `Bearer ${token}` })
//         .end((err, res) => {
//           res.should.have.status(200);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('success');
//           res.body.should.have.property('message').eq('Berhasil Logout, JWT token berhasil di revoke');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was Empty', (done) => {
//       chai.request(server)
//         .put('/users/logout')
//         .set({ "Authorization": `Bearer ` })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('jwt must be provided');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was expired', (done) => {
//       chai.request(server)
//         .put('/users/logout')
//         .set({ "Authorization": `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTUwLCJzaWduYXR1cmUiOiJBWHdLSTkiLCJpYXQiOjE2OTE0NzE3MDQsImV4cCI6MTY5MTQ3NTMwNH0.VMXZFRo1YzoFbOPbzhlkdn5Ia3dvo_GnJIhfeHiUQNE` })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('jwt expired');

//           done()
//         })
//     });

//     it('should return fail if JWT Token was wrong', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/logout')
//         .set({ "Authorization": `Bearer abc${token}` })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('invalid token');

//           done()
//         })
//     });

//     it('should return fail if JWT Token has Logout', (done) => {
//       const token = store.get('token')
//       chai.request(server)
//         .put('/users/logout')
//         .set({ "Authorization": `Bearer ${token}` })
//         .end((err, res) => {

//           res.should.have.status(400);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('fail');
//           res.body.should.have.property('message').eq('Gagal Logout, Akun Telah Logout');

//           done()
//         })
//     });
//   });

//   describe('Get History API Tests', () => {

//     it('Should return success if get history was successful', (done) => {
//       const token = store.get('token')

//       chai.request(server)
//         .get('/users/history')
//         .set({ "Authorization": `Bearer ${token}` })
//         .end((err, res) => {
//           const activities = res.body.data.map(element => {
//             return element.activity
//           });

//           res.should.have.status(200);
//           res.should.be.a('object');
//           res.body.should.have.property('status').eq('success');
//           res.body.should.have.property('message').eq('Berhasil Get Riwayat');
//           res.body.should.have.property('data')
//           activities.should.include.members(['Logout', 'Update Password', 'Update Nama Lengkap', 'Login'])
//           done()
//         });
//     });

//     after(() => {
//       sequelize.query('DELETE FROM users')
//     });
//   });

// });
