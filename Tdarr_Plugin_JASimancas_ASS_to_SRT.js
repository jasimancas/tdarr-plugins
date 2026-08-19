const loadDefaultValues = require('../methods/loadDefaultValues');
/* eslint-disable */
const details = () => {
  return {
    id: "Tdarr_Plugin_JASimancas_ASS_to_SRT",
    Stage: "Pre-processing",
    Name: "JASimancas - Convert ASS subs to SRT (text)",
    Type: "Subtitle",
    Operation: "Transcode",
    Description: `This plugin transform ASS subs to SRT (text) subs \n\n`,
    Version: "2.0",
    Tags: "ffmpeg,subtitiles",
    Inputs:[],
  };
};

// eslint-disable-next-line no-unused-vars
const plugin = (file, librarySettings, inputs, otherArguments) => {
  // eslint-disable-next-line no-unused-vars,no-param-reassign
  inputs = loadDefaultValues(inputs, details);
  //Must return this object at some point in the function else plugin will fail.

  let response = {
    processFile: false,
    preset: "",
    container: "",
    handBrakeMode: false,
    FFmpegMode: false,
    reQueueAfter: true,
    infoLog: "",
  };

  let subsArr = file.ffProbeData.streams.filter(row => row.codec_name === 'ass')

  if (subsArr.length === 0) {
    response.infoLog += "No subs in file to extract! \n";
    response.infoLog += `-------------------------- \n`;
    return response
  }

  response = {
    processFile: true,
    preset: `, -map 0 -c copy -c:s text`,
    container: "." + file.container,
    handBrakeMode: false,
    FFmpegMode: true,
    reQueueAfter: true,
    infoLog: "Found sub(s) to convert",
  };

  return response;
};


module.exports.details = details;
module.exports.plugin = plugin;