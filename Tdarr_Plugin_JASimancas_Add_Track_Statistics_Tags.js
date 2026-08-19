/* eslint no-plusplus: ["error", { "allowForLoopAfterthoughts": true }] */
const details = () => ({
  id: 'Tdarr_Plugin_JASimancas_Add_Track_Statistics_Tags',
  Stage: 'Pre-processing',
  Name: 'JASimancas-Add track_statistics_tags',
  Type: 'Any',
  Operation: 'Transcode',
  Description: 'Add track_statistics_tags to MKV. \n\n',
  Version: '2.0',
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
  var currentfilename = file._id;
  var proc = require("child_process");
  try {
    proc.execFileSync('mkvpropedit', ['--add-track-statistics-tags', currentfilename]);
    var ffProbe = JSON.parse(proc.execFileSync(
      '/app/configs/ffprobe',
      ['-hide_banner', '-show_streams', '-print_format', 'json', currentfilename],
    ));
    if (ffProbe.streams) { file.ffProbeData.streams = ffProbe.streams; }
    response.infoLog += "mkvpropedit: [OK]\n";
    response.reQueueAfter = true;
  } catch (err) {
    response.infoLog += `mkvpropedit: [ERROR] ${err.message}\n`;
  }
  return response;
};
module.exports.details = details;
module.exports.plugin = plugin;
