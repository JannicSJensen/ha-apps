# HA Dashboard

This standalone React/Vite/GitHub Spark dashboard was migrated from the
private `ha-dashboard` repository into the public
[ha-apps](https://github.com/JannicSJensen/ha-apps) repository with its original
commit history. It is not a Supervisor app and is not listed in the HA app store.

The original scripts are `npm run dev` and `npm run build`, run from
`ha-dashboard/`. This is a source-only import: its original Vite configuration
requires GitHub Spark plugins that are absent from the public `@github/spark`
package, so a plain `npm ci` installation cannot currently build it outside
that environment. Those pre-existing dependencies are not changed by this
migration, and the project is not part of the app CI.

Keep Home Assistant addresses and access tokens out of source control.

## Original Spark template information

# ✨ Welcome to Your Spark Template!
You've just launched your brand-new Spark Template Codespace — everything’s fired up and ready for you to explore, build, and create with Spark!

This template is your blank canvas. It comes with a minimal setup to help you get started quickly with Spark development.

🚀 What's Inside?
- A clean, minimal Spark environment
- Pre-configured for local development
- Ready to scale with your ideas
  
🧠 What Can You Do?

Right now, this is just a starting point — the perfect place to begin building and testing your Spark applications.

🧹 Just Exploring?
No problem! If you were just checking things out and don’t need to keep this code:

- Simply delete your Spark.
- Everything will be cleaned up — no traces left behind.

📄 License For Spark Template Resources 

The Spark Template files and resources from GitHub are licensed under the terms of the MIT license, Copyright GitHub, Inc.
