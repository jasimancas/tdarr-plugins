function details() {
    return {
        id: 'Tdarr_Plugin_JASimancas_Remove_Duplicate_Audio_EAC3',
        Stage: 'Pre-processing',
        Name: 'JASimancas - Remove duplicate audio and keep EAC3',
        Type: 'Audio',
        Operation: 'Remove',
        Description: 'This plugin keep only SPA EAC3 codec if it is possible \n\n',
        Version: '2.0',
        Tags: 'pre-processing,ffmpeg,audio only',
    };
}

function plugin(file, librarySettings, inputs) {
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
    let audioJ = 0;
    let convert = false;
    let audios = 0;

    // Check if file is a video. If it isn't then exit plugin.
    if (file.fileMedium !== 'video') {
        console.log('File is not video');
        response.infoLog += 'File is not video \n';
        response.processFile = false;
        return response;
    }

    //Streams de audio
    for (let i = 0; i < file.ffProbeData.streams.length; i++) {
        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
            const language = (file.ffProbeData.streams[i].tags && file.ffProbeData.streams[i].tags.language) || 'und';
            response.infoLog += `Track: ${i} - Index: ${file.ffProbeData.streams[i].index} - Codec: ${file.ffProbeData.streams[i].codec_name} (Channels: ${file.ffProbeData.streams[i].channels}) - Language = ${language} \n`;
            audios += 1;
        }
    }
    response.infoLog += `Audio Tracks: ${audios} \n`;

    // Go through each stream in the file.
    for (let i = 0; i < file.ffProbeData.streams.length; i++) {
        audioJ = 0;
        for (let j = 0; j < file.ffProbeData.streams.length; j++) {
            try {
                if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio' && file.ffProbeData.streams[j].codec_type.toLowerCase() === 'audio') {
                    if (file.ffProbeData.streams[i].codec_name === "eac3" && file.ffProbeData.streams[j].codec_name !== "eac3") {
                        if (file.ffProbeData.streams[i].tags.language === file.ffProbeData.streams[j].tags.language) {
                            response.infoLog += `Deleting: \n`
                            response.infoLog += `Track: ${j} - Index: ${file.ffProbeData.streams[j].index} - Codec: ${file.ffProbeData.streams[j].codec_name} - Language = ${file.ffProbeData.streams[j].tags.language}\n`;
                            ffmpegCommandInsert += `-map -0:a:${audioJ} `;
                            convert = true;
                        }
                    }
                    if ((file.ffProbeData.streams[i].codec_name === file.ffProbeData.streams[j].codec_name)) {
                        if (file.ffProbeData.streams[i].tags.language === file.ffProbeData.streams[j].tags.language) {
                            if (file.ffProbeData.streams[i].channels > file.ffProbeData.streams[j].channels
                                || (file.ffProbeData.streams[i].channels === file.ffProbeData.streams[j].channels && i < j)) {
                                response.infoLog += `Deleting: \n`
                                response.infoLog += `Track: ${j} - Index: ${file.ffProbeData.streams[j].index} - Codec: ${file.ffProbeData.streams[j].codec_name} (Channels: ${file.ffProbeData.streams[j].channels}) - Language = ${file.ffProbeData.streams[j].tags.language}\n`;
                                ffmpegCommandInsert += `-map -0:a:${audioJ} `;
                                convert = true;
                            }
                        }
                    }
                }

            } catch (err) { }

            if (file.ffProbeData.streams[j].codec_type.toLowerCase() === 'audio') {
                audioJ += 1;
            }
        }
        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
            audioI += 1;
        }
    }

    if (convert === true) {
        response.processFile = true;
        response.preset = `, -map 0 ${ffmpegCommandInsert} -c copy -max_muxing_queue_size 9999`;
        response.container = `.${file.container}`;
        response.reQueueAfter = true;
    } else {
        response.processFile = false;
        response.infoLog += "File doesn't contain track to delete.\n";
        response.infoLog += `-------------------------- \n`;
    }
    return response;
}
module.exports.details = details;
module.exports.plugin = plugin;