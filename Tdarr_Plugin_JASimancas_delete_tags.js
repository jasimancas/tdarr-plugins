/* eslint no-plusplus: ["error", { "allowForLoopAfterthoughts": true }] */
const details = () => ({
  id: 'Tdarr_Plugin_JASimancas_delete_tags',
  Stage: 'Pre-processing',
  Name: 'JASimancas-Delete MKV tags',
  Type: 'Metadata',
  Operation: 'Transcode',
  Description: 'Delete MKV tags. \n\n',
  Version: '1.0',
  Tags: 'Metadata',
  Inputs:[]
});

// eslint-disable-next-line no-unused-vars
const plugin = (file, inputs) => {
  const lib = require('../methods/lib')();
  // eslint-disable-next-line no-unused-vars,no-param-reassign
  inputs = lib.loadDefaultValues(inputs, details);
  var response = {
    processFile: false,
    preset: "",
    container: ".mkv",
    handBrakeMode: false,
    FFmpegMode: true,
    reQueueAfter: false,
    infoLog: ""
  }
  var currentfilename = file._id;
  var strmkvpropeditcommand = 'mkvpropedit --tags all: --chapters ""';
  strmkvpropeditcommand += ' "' + currentfilename + '"';
  response.infoLog += "Deletings tags\n";
  var output = "";
  var proc = require("child_process");
  try {
    output = proc.execSync(strmkvpropeditcommand);
  } catch (err) {
    output += err;
  }
  return response;
};
module.exports.details = details;
module.exports.plugin = plugin;
