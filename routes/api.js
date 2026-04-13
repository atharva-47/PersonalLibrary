'use strict';

const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title:    { type: String, required: true },
  comments: { type: [String], default: [] }
});

const Book = mongoose.model('Book', bookSchema);

module.exports = function(app) {

  mongoose.connect(process.env.DB);

  app.route('/api/books')

    .get(async function(req, res) {
      const books = await Book.find({});
      res.json(books.map(b => ({
        _id:          b._id,
        title:        b.title,
        commentcount: b.comments.length
      })));
    })

    .post(async function(req, res) {
      const title = req.body.title;
      if (!title) return res.send('missing required field title');

      const book = await Book.create({ title });
      res.json({ _id: book._id, title: book.title });
    })

    .delete(async function(req, res) {
      await Book.deleteMany({});
      res.send('complete delete successful');
    });

  app.route('/api/books/:id')

    .get(async function(req, res) {
      const book = await Book.findById(req.params.id).catch(() => null);
      if (!book) return res.send('no book exists');
      res.json({ _id: book._id, title: book.title, comments: book.comments });
    })

    .post(async function(req, res) {
      const comment = req.body.comment;
      if (!comment) return res.send('missing required field comment');

      const book = await Book.findById(req.params.id).catch(() => null);
      if (!book) return res.send('no book exists');

      book.comments.push(comment);
      await book.save();
      res.json({ _id: book._id, title: book.title, comments: book.comments });
    })

    .delete(async function(req, res) {
      const book = await Book.findByIdAndDelete(req.params.id).catch(() => null);
      if (!book) return res.send('no book exists');
      res.send('delete successful');
    });

};