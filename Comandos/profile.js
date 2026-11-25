const { Command } = require("../modulos/MCommand.js");

prototype = {
  alias: ["profile", "p", "perfil"], //nombre del comando
  descripcion: "Pull up a profile, your or anyone's", // que hace
  costo: 0, //cuanto cuesta
  callback: async (args, message, client, system) => {
    let user = message.author.dbuser;
    let discorduser = message.member;

    let target = message.mentions.members.first() || await system.findOneMember(args[0], message);

    if (target) {
      try {
        user = await system.mongoclient.findUser(target.id);

      }
      catch (e) {
        console.log(e);
        let dbuser = new system.dbuser(target.id, target.displayName);
        //await system.mongoclient.insertUser(dbuser);
        user = dbuser;

        console.log(dbuser);
      };
      discorduser = target;
    }

    console.log(user)

    let embed = new system.embed()
      .setColor(discorduser.displayColor)
      .setThumbnail(discorduser.user.displayAvatarURL())
      .setTitle(discorduser.displayName)
      .addFields(
        { name: "Currency", value: system.currency + user.currency.toString() + await findRank(user._id) },
        { name: "Income", value: system.currency + user.pay().toString() , inline: true },
        { name: "XP", value: user.xp.toString(), inline: true },
        { name: "Lvl", value: user.lvl.toString(), inline: true },
        { name: "Boxes", value: "📦" + user.cajas.toString(), inline: true }
      );
    message.channel.send({ embeds: [embed] })

    async function findRank(userid) {
      let users = (await system.mongoclient.users.find({
          _id: {
            '$ne': client.user.id,
          },
          currency: {
            '$gt': 0,
          }
        })
        .sort({
          currency: -1,
        })
        .toArray())
        .map((u) => 
          u._id
        )

      let rank = (users.indexOf(userid) + 1)

      switch (rank) {
        case 1:
          return "🥇";
        case 2:
          return "🥈";
        case 3:
          return "🥉";
        default:
          return " #" + rank;
      }
    }
  }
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
