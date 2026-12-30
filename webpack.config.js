const fs = require('fs');
const path = require('path');

/*
 * Pages load their scripts straight from src/js and the site root, so this
 * build is a check, not a bundle the site ships: every page script and the
 * PWA files must parse and bundle cleanly. The output in dist/ is ignored.
 */
const pageScripts = Object.fromEntries(
  fs
    .readdirSync(path.resolve(__dirname, 'src/js'))
    .filter((file) => file.endsWith('.js'))
    .map((file) => [path.basename(file, '.js'), `./src/js/${file}`]),
);

module.exports = {
  /*
   * Build mode: 'development' or 'production'
   */
  mode: 'development',

  entry: { ...pageScripts, pwa: './pwa.js', intro: './intro/do-intro.js', sw: './sw.js' },

  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
  },

  devServer: {
    static: './dist',
  },

  module: {
    rules: [
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.scss$/,
        use: ['style-loader', 'css-loader', 'sass-loader'],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/,
        type: 'asset/resource',
      },
    ],
  },
};
