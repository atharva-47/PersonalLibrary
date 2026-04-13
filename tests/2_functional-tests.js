const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {
  let testId;

  suite('Routing tests', function() {

    suite('POST /api/books with title => create book object/expect book object', function() {

      test('Title given', function(done) {
        chai.request(server)
          .post('/api/books')
          .send({ title: 'Test Book' })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.property(res.body, 'title');
            assert.property(res.body, '_id');
            assert.equal(res.body.title, 'Test Book');
            testId = res.body._id;
            done();
          });
      });

      test('No title given', function(done) {
        chai.request(server)
          .post('/api/books')
          .send({})
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'missing required field title');
            done();
          });
      });

    });

    suite('GET /api/books => array of books', function() {

      test('Get list of books', function(done) {
        chai.request(server)
          .get('/api/books')
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.isArray(res.body);
            res.body.forEach(book => {
              assert.property(book, 'title');
              assert.property(book, '_id');
              assert.property(book, 'commentcount');
            });
            done();
          });
      });

    });

    suite('GET /api/books/[id] => book object with [id]', function() {

      test('Test book with valid id', function(done) {
        chai.request(server)
          .get('/api/books/' + testId)
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.property(res.body, 'title');
            assert.property(res.body, '_id');
            assert.property(res.body, 'comments');
            assert.isArray(res.body.comments);
            done();
          });
      });

      test('Test book with invalid id', function(done) {
        chai.request(server)
          .get('/api/books/invalid-id-000')
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');
            done();
          });
      });

    });

    suite('POST /api/books/[id] => add comment/expect book object with id', function() {

      test('Test posting comment with valid id', function(done) {
        chai.request(server)
          .post('/api/books/' + testId)
          .send({ comment: 'Great book!' })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.property(res.body, 'comments');
            assert.include(res.body.comments, 'Great book!');
            done();
          });
      });

      test('Test posting comment with invalid id', function(done) {
        chai.request(server)
          .post('/api/books/invalid-id-000')
          .send({ comment: 'Great book!' })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');
            done();
          });
      });

      test('Test posting no comment with valid id', function(done) {
        chai.request(server)
          .post('/api/books/' + testId)
          .send({})
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'missing required field comment');
            done();
          });
      });

    });

    suite('DELETE /api/books/[id] => delete book object id', function() {

      test('Test delete with valid id', function(done) {
        chai.request(server)
          .delete('/api/books/' + testId)
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'delete successful');
            done();
          });
      });

      test('Test delete with invalid id', function(done) {
        chai.request(server)
          .delete('/api/books/invalid-id-000')
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'no book exists');
            done();
          });
      });

    });

  });

});