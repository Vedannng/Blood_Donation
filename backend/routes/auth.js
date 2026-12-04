const express = require("express");
const router = express.Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "demo" && password === "demo") {
    res.send({ success: true });
  } else {
    res.send({ success: false });
  }
});

module.exports = router;