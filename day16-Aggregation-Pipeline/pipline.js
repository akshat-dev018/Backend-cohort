const response = await usermodel.aggregate([
  {
    '$sort': {
      'age': 1
    }
  }, {
    '$group': {
      '_id': '$city', 
      'users': {
        '$push': '$username'
      }
    }
  }
])