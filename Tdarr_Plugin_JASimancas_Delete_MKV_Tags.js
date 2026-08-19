/* eslint no-plusplus: ["error", { "allowForLoopAfterthoughts": true }] */
const details = () => ({
  id: 'Tdarr_Plugin_JASimancas_Delete_MKV_Tags',
  Stage: 'Pre-processing',
  Name: 'JASimancas-Delete MKV tags',
  Type: 'Any',
  Operation: 'Transcode',
  Description: 'Delete MKV tags. \n\n',
  Version: '2.0',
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
  response.infoLog += "Deleting tags\n";
  var proc = require("child_process");
  try {
    proc.execFileSync('mkvpropedit', ['--tags', 'all:', '--chapters', '', currentfilename]);
    response.infoLog += "mkvpropedit: [OK]\n";
  } catch (err) {
    response.infoLog += `mkvpropedit: [ERROR] ${err.message}\n`;
  }
  return response;
};
module.exports.details = details;
module.exports.plugin = plugin;
