// import dotenv express cors
// loads .env file contents into process.env
require('dotenv').config()
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express=require('express')
const cors=require('cors')
const router=require('./Routes/route')
require('./config/db')

const bookServer = express()
// use cors
bookServer.use(cors())
// middleware that only parse json and only looks at requests where the content-type header matches the type option.
bookServer.use(express.json())
// use router
bookServer.use(router)
// this is a build-in middleware function in express.it serves static files and is based on server-side
bookServer.use('/uploads',express.static('./uploads'))



bookServer.get('/',(req,res)=>{
    res.status(200).send('<h1 style=color:blue>Book-server started running!!!</h1>')
})

const PORT=process.env.PORT || 3000

if (require.main === module) {
    bookServer.listen(PORT, () => {
        console.log(`book-server started running at PORT:${PORT}`)
    })
}

module.exports = bookServer