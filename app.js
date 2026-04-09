const express = require('express')
const path = require('path')

const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

const dbpath = path.join(__dirname, 'cricketTeam.db')
const app = express()
app.use(express.json())

let db = null

const modifiedDetails = obj => ({
  playerId: obj.player_id,
  playerName: obj.player_name,
  jerseyNumber: obj.jersey_number,
  role: obj.role,
})

const modifiedResult = aarayList => aarayList.map(obj => modifiedDetails(obj))

const dataBaseInitilization = async () => {
  try {
    db = await open({
      filename: dbpath,
      driver: sqlite3.Database,
    })

    app.listen(3000, () => {
      console.log('server started')
    })
  } catch (e) {
    console.log(e.message)
    process.exit(1)
  }
}

// get api

app.get('/players/', async (request, response) => {
  const getPlayerQuries = ` 
       select * 
       from 
       cricket_team 
    `

  const allPlayer = await db.all(getPlayerQuries)
  response.send(modifiedResult(allPlayer))
})

// post api

app.post('/players/', async (request, response) => {
  const playerDetail = request.body
  const {playerName, jerseyNumber, role} = playerDetail

  const postQueries = `
    insert into
    cricket_team(player_name, jersey_number,role)
    values
    (
     '${playerName}',
       ${jerseyNumber},
       '${role}'
    )

  `
  await db.run(postQueries)
  response.send('Player Added to Team')
})

// app.post('/players/', async (request, response) => {
//   const playerDetail = request.body
//   const {playerName, jerseyNumber, role} = playerDetail

//   const postQueries = `
//     INSERT INTO cricket_team (player_name, jersey_number, role)
//     VALUES ('${playerName}', ${jerseyNumber}, '${role}')
//   `

//   await db.run(postQueries)

//   // Response mein player_id bhi bhejna padega shayad
//   response.send('Player Added to Team')
// })

// get api by playerId

app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const getPlayerQuries = `
        select * 
        from
        cricket_team  
        where
        player_id = ${playerId}
  `
  const dbResult = await db.get(getPlayerQuries)
  response.send(modifiedDetails(dbResult))
})

// update api

app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const playerDetails = request.body
  const {playerName, jerseyNumber, role} = playerDetails

  const updateQuires = `
      update 
      cricket_team 
      set 
      player_name = '${playerName}',
      jersey_number = ${jerseyNumber},
      role = '${role}' 
      where 
      player_id = ${playerId}
  `
  await db.run(updateQuires)
  response.send('Player Details Updated')
})

// delete player

app.delete('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const deleteQuries = `
          delete from cricket_team 
          where 
          player_id = ${playerId}
     `
  await db.run(deleteQuries)
  response.send('Player Removed')
})

dataBaseInitilization()

module.exports = app
