function details() {
    return {
        id: 'Tdarr_Plugin_JASimancas_Set_Default_Forced_Audio',
        Stage: 'Pre-processing',
        Name: 'JASimancas - Set audio Default & Forced',
        Type: 'Audio',
        Operation: 'Transcode',
        Description: 'This plugin set audio default and forced. \n\n',
        Version: '2.0',
        Tags: 'pre-processing,ffmpeg,audio only,configurable',
        Inputs: [
            {
              name: "preferred_language",
              type:'string',
              defaultValue:'spa',
              inputUI: {
                type: 'text',
              },
              tooltip: `Specify one language tag for Tdarr to set Default and Forced
      
              \\nExample:\\n
      
              spa
              `,
            },
          ],
    };
}

function plugin(file, librarySettings, inputs) {
    const lib = require('../methods/lib')();
    inputs = lib.loadDefaultValues(inputs, details);
    const response = {
        processFile: false,
        preset: '',
        container: `.${file.container}`,
        handBrakeMode: false,
        FFmpegMode: true,
        reQueueAfter: false,
        infoLog: '',
    };

    let ffmpegCommandInsert = '';
    let audioI = 0;
    let convert = false;
    let lang = inputs.preferred_language

    if (file.fileMedium !== 'video') {
        console.log('File is not video');
        response.infoLog += 'File is not video \n';
        response.processFile = false;
        return response;
    }

    if (!lang) {
        response.infoLog += '☒ preferred_language not set, please configure required options. Skipping this plugin. \n';
        response.processFile = false;
        return response;
    }

    if (file.mediaInfo && file.mediaInfo.track && file.mediaInfo.track[0] && file.mediaInfo.track[0].AudioCount > 1) { //editado
        for (let i = 0; i < file.ffProbeData.streams.length; i++) {
            try {
                if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
                    if (file.ffProbeData.streams[i].tags.language === lang && (file.ffProbeData.streams[i].disposition.default === 0 || file.ffProbeData.streams[i].disposition.forced === 0)) {
                        response.infoLog += `${file.ffProbeData.streams[i].tags.language} -> default = ${file.ffProbeData.streams[i].disposition.default} | forced = ${file.ffProbeData.streams[i].disposition.forced} \n`;
                        response.infoLog += `Setting ${file.ffProbeData.streams[i].tags.language} default and forced \n`;
                        ffmpegCommandInsert += `-disposition:a:${audioI} +default+forced `;
                        convert = true;
                    }
                    if (file.ffProbeData.streams[i].tags.language !== lang && (file.ffProbeData.streams[i].disposition.default === 1 || file.ffProbeData.streams[i].disposition.forced === 1)) {
                        response.infoLog += `Unsetting ${file.ffProbeData.streams[i].tags.language} default and forced \n`;
                        ffmpegCommandInsert += `-disposition:a:${audioI} 0 `;
                        convert = true;
                    }
                }
            } catch (err) { }
            if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
                audioI += 1;
            }
        }
    }

    if (convert === true) {
        response.processFile = true;
        response.preset = `, -map 0 ${ffmpegCommandInsert} -c copy -max_muxing_queue_size 9999`;
        response.container = `.${file.container}`;
        response.reQueueAfter = false;
    } else {
        response.processFile = false;
        response.infoLog += "File doesn't contain tracks to set disposition.\n";
        response.infoLog += `-------------------------- \n`;
    }
    return response;
}
module.exports.details = details;
module.exports.plugin = plugin;