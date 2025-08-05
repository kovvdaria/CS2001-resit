const cors = require('cors')
const express = require('express')
const fs = require('fs')
const path = require('path')
const app = express()
const port = 3000

app.use(cors())
app.use(express.json())

// serve html/css/js files from same folder
app.use(express.static(path.join(__dirname)))

// serve feedback page
app.get('/view-feedback', (req, res) => {
  res.sendFile(path.join(__dirname, 'feedback.html'))
})

// init feedback from file if exists
let feedback = []

try {
  const data = fs.readFileSync('feedback.json', 'utf-8')
  feedback = JSON.parse(data)
} catch (err) {
  console.log('no feedback.json found, using default')
  feedback = [
    { id: 1, user: "Alice", message: "Great app!" },
    { id: 2, user: "Bob", message: "Needs more features." }
  ]
}

// get all fb
app.get('/feedback', (req, res) => {
  res.json(feedback)
})

// post new fb
app.post('/feedback', (req, res) => {
  const { user, message } = req.body

  // basic check
  if (!user || !message) {
    return res.status(400).json({ error: "need 'user' + 'message'" })
  }

  const newFeedback = {
    id: feedback.length + 1,
    user,
    message
  }

  feedback.push(newFeedback)

  // write to file (so it looks real)
  fs.writeFile('feedback.json', JSON.stringify(feedback, null, 2), err => {
    if (err) {
      console.error('file write fail:', err)
      return res.status(500).json({ error: "can't save fb" })
    }
    res.status(201).json({ success: true, feedback: newFeedback })
  })
})

app.listen(port, () => {
  console.log(`server @ http://localhost:${port}`)
})
