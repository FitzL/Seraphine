const { Command } = require("../modulos/MCommand.js");
const https = require("https");
var bt;

prototype = {
  alias: ["image", "img", "images"], //nombre del comando
  descripcion: "Check ping!", // que hace
  costo: 5, //cuanto cuesta
  testing: false, //se está probando?
  callback: async (args, message, client, system) => {
    bt = system.braveKey;
    query = args.join(" ");
    const results = await imageSearch(query, 1, system.braveKey);

    const image = results[0];

    let imageTitle = image.title.toString().slice(0, 50) + (image.title.toString().length > 50 ? "..." : "");
    console.log(imageTitle, query);
    if (imageTitle.length < 1) imageTitle = query;
    console.log(imageTitle, query);

    console.log(image);

    let embed = new system.embed()
      .setColor(message.member.displayColor)
      .setURL(image.url)
      .setTitle(imageTitle)
      .setImage(image.thumbnail.toString())
      .setFooter({ text: getRandomMessage(), iconURL: "https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/brave-browser-icon.png"});
    message.channel.send({ embeds: [embed] })
  }
}

function getRandomMessage() {
  list = [
    "me pican los cocos",
    "Brave Browser",
    "Lolced = Gay",
    "Monogatari no es tan pedo como parece",
    "Leanse \"My Dearest Self With Aforethought Malice\""
  ]
  return list[~~(list.length * Math.random())]
}

function imageSearch(query, count = 10) {
  return new Promise((resolve, reject) => {
    const params = new URLSearchParams({
      q: query,
      count: count.toString(),
      safesearch: "strict"
    })

    const options = {
      hostname: "api.search.brave.com",
      path: `/res/v1/images/search?${params}`,
      method: "GET",
      headers: {
        "X-Subscription-Token": bt,
        "Accept": "application/json"
      }
    };

    const request = https.request(options, response => {
      let data = "";

      response.on("data", chunk => {
        data += chunk;
      });

      response.on("end", () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          return reject(
            new Error(`Brave API returned ${response.statusCode}: ${data}`)
          );
        }

        try {
          const json = JSON.parse(data);

          resolve(json.results.map(image => ({
            title: image.title,
            url: image.url,
            thumbnail: image.thumbnail?.src
          })));
        } catch (error) {
          reject(error);
        }
      })
    })


    request.on("error", reject);

    request.end();

  })
}

let command = new Command(
  prototype.alias,
  prototype.descripcion,
  prototype.help,
  prototype.costo,
  prototype.testing,
  prototype.callback,
  prototype.init
)

module.exports = command;