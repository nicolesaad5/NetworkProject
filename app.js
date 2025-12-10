var express = require("express");
var path = require("path");
var app = express();

//connecting the DB
const { MongoClient } = require("mongodb");

const client = new MongoClient("mongodb://127.0.0.1:27017");

client.connect();
const db = client.db("myDB");

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

//intialization of user
var c_username = "";

// '/' means default route
// call view page
// req is output from '/' and res is return

//login
app.get("/", function (req, res) {
  // res.render('login');
  res.render("login");
});

app.post("/login", function (req, res) {
  // Basic validation
  if (!req.body.username || !req.body.password) {
    return res.render("login", { 
      error: "Username and password are required",
    });
  }

  db.collection("myCollection")
    .findOne({ username: req.body.username })
    .then((result) => {
      if (result) {
        if (req.body.password === result.password) {
          // Successful login - go to home
          c_username = req.body.username;
          return res.render("home");
        } else {
          // Wrong password
          return res.render("login", { error: "Invalid password" });
        }
      } else {
        // User not found
        return res.render("login", { error: "User not found" });
      }
    })
    .catch((error) => {
      console.error("Database error:", error);
      return res.render("login", { error: "Database error" });
    });
});

//register
app.get("/registration", function (req, res) {
  res.render("registration");
});

app.post("/registration", async function (req, res) {
  try {
    const { username, password } = req.body;

    // Basic validation
    if (!username || !password) {
      return res.render("registration", {
        error: "Username and password are required",
      });
    }

    // Check if user already exists
    const existingUser = await db
      .collection("myCollection")
      .findOne({ username: username });
    if (existingUser) {
      return res.render("registration", { error: "Username already exists" });
    }

    // Insert new user
    await db.collection("myCollection").insertOne({
      username: username,
      password: password,
      wantToGo: []
    });

    res.render("login", { success: "Registration successful! Please login." });
  } catch (error) {
    console.error("Registration error:", error);
    res.render("registration", {
      error: "Registration failed. Please try again.",
    });
  }
});

//DYNAMIC helper !!!!!!!!!!!
async function addToWantToGo(pageName) {
  try {
    var count_updt = await db.collection("myCollection").updateOne(
      { username: c_username },
      {
        $addToSet: {
          wantToGo: pageName,
        },
      }
    );
    if (count_updt.modifiedCount === 0) {
      // alert("No changes made to the wantToGo list ,because it was already present.");
      return { success: false };
    } else {
      return { success: true };
    }
  } catch (error) {
    console.error("Error:", error);
  }
}
//DYNAMIC add in list want to go !!!!!!!!!!!
app.post("/add-to-want-to-go", async function (req, res) {
  try {
    const pageName = req.body.pageName;

    if (!c_username) {
      return res.redirect("/"); // Redirect to login if not logged in
    }

    var result_addToWantToGo = await addToWantToGo(pageName);
    //nothing addedd
    if (result_addToWantToGo.success === false) {
     return res.redirect("/" + pageName + "?message=Already+in+your+list");
    }
    //added
    return res.redirect("/" + pageName );
  } catch (error) {
    console.error("Error:", error);
    res.redirect("back");
  }
});

//hiking
app.get("/hiking", function (req, res) {
  res.render("hiking");
});

//inca
app.get("/inca", function (req, res) {

  const message = req.query.message;
  res.render("inca", { message });

});

//annapurna
app.get("/annapurna", function (req, res) {

  const message = req.query.message;
  res.render("annapurna", { message });

});

//cities
app.get("/cities", function (req, res) {
  
  res.render("cities");

});

//paris
app.get("/paris", function (req, res) {

  const message = req.query.message;
  res.render("paris", { message });

});

//rome
app.get("/rome", function (req, res) {

  const message = req.query.message;
  res.render("rome", { message });

});

//islands
app.get("/islands", function (req, res) {
  
  res.render("islands");

});

//bali
app.get("/bali", function (req, res) {

  const message = req.query.message;
  res.render("bali", { message });

});

//santorini
app.get("/santorini", function (req, res) {

  const message = req.query.message;
  res.render("santorini", { message });

});

app.get("/wanttogo", function (req, res) {
  if (!c_username) {
    return res.redirect("/"); // Redirect to login if not logged in
  }

  db.collection("myCollection")
    .findOne({ username: c_username })
    .then((user) => {
      if (user) {

        if(user.wantToGo.length > 0)
          return res.render("wanttogo", { wantToGoList: user.wantToGo });

        //wanttogo is currently empty
        return res.render("wanttogo", { wantToGoList: ["it's currently empty"] });

      } else {
        res.redirect("/");
      }
    })
    .catch((error) => {
      console.error("Database error:", error);
      res.redirect("/");
    });
});

app.post("/search", function (req, res) {
  res.render("searchresults");
});

app.get("/searchresults", function (req, res) {
   
});

app.listen(3000);
