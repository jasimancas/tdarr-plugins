/* eslint no-plusplus: ["error", { "allowForLoopAfterthoughts": true }] */
const details = () => ({
  id: 'Tdarr_Plugin_JASimancas_track_statistics_tags',
  Stage: 'Pre-processing',
  Name: 'JASimancas-Add track_statistics_tags',
  Type: 'Metadata',
  Operation: 'Transcode',
  Description: 'Add track_statistics_tags to MKV. \n\n',
  Version: '1.0',
  Tags: 'Metadata',
  Inputs: []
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
    reQueueAfter: true,
    infoLog: ""
  }
  // var currentfilename = file._id;
  // var strmkvpropeditcommand = "mkvpropedit --add-track-statistics-tags";
  // strmkvpropeditcommand += ' "' + currentfilename + '"';
  // response.infoLog += "Adding Track statistics tags\n";
  // var output = "";
  // var proc = require("child_process");
  // try {
  //   output = proc.execSync(strmkvpropeditcommand);
  // } catch (err) {
  //   output += err;
  // }
  // return response;
  var currentfilename = file._id;
  var strmkvpropeditcommand = "mkvpropedit --add-track-statistics-tags";
  strmkvpropeditcommand += ' "' + currentfilename + '"';
  var output = "";
  var proc = require("child_process");
  try {
    output = proc.execSync(strmkvpropeditcommand);
    ffProbe = JSON.parse(proc.execSync("/app/configs/ffprobe -hide_banner -show_streams -print_format json " + ' "' + currentfilename + '"'));
    if (ffProbe.streams) { file.ffProbeData.streams = ffProbe.streams; }
    response.infoLog += "mkvpropedit: [OK]\n";
    response.reQueueAfter = true;
  } catch (err) {
    output += err;
  }
  return response;
};
module.exports.details = details;
module.exports.plugin = plugin;
