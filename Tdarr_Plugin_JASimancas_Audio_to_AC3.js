function details() {
    return {
        id: 'Tdarr_Plugin_JASimancas_Audio_to_AC3',
        Stage: 'Pre-processing',
        Name: 'JASimancas - Audio to ac3',
        Type: 'Audio',
        Operation: 'Transcode',
        Description: 'This plugin convert audios to ac3 \n\n',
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
    let haveAC3 = 0;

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
        haveAC3 = 0;
        try {
            if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
                for (let j = 0; j < file.ffProbeData.streams.length; j++) {
                    if (file.ffProbeData.streams[j].codec_type.toLowerCase() === 'audio' && file.ffProbeData.streams[j].codec_name === "ac3") {
                        if (file.ffProbeData.streams[i].tags.language === file.ffProbeData.streams[j].tags.language) {
                            haveAC3 = 1;
                        }
                    }
                }
                audioJ += 1;
                if (haveAC3 == 0) {
                    ffmpegCommandInsert += ` -c:a:${audioI} ac3 `;
                    //Stereo 2.0 (2 Channels)
                    if (file.ffProbeData.streams[i].channels == 2) {
                        //AAC
                        if (file.ffProbeData.streams[i].codec_name === "aac" && file.ffProbeData.streams[i].tags.hasOwnProperty("BPS")) {
                            if (parseInt(file.ffProbeData.streams[i].tags['BPS']) < 128000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 192k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS']))/1000}k to ac3 192k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 256k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS']))/1000}k to ac3 256k \n`
                                convert = true
                            }
                        }
                        //EAC3
                        if (file.ffProbeData.streams[i].codec_name === "eac3") {
                            if (parseInt(file.ffProbeData.streams[i].bit_rate) < 159000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 192k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to ac3 192k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 256k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to ac3 256k \n`
                                convert = true
                            }
                        }
                        //MP3
                        if (file.ffProbeData.streams[i].codec_name === "mp3") {
                            if (parseInt(file.ffProbeData.streams[i].bit_rate) < 159000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 192k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to ac3 192k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 256k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to ac3 256k \n`
                                convert = true
                            }
                        }

                    }
                    //5.1 (6 Channels)
                    if ((file.ffProbeData.streams[i].channels == 6) || (file.ffProbeData.streams[i].channels == 8)) {
                        //AAC
                        if (file.ffProbeData.streams[i].codec_name === "aac" && file.ffProbeData.streams[i].tags.hasOwnProperty("BPS")) {
                            if (parseInt(file.ffProbeData.streams[i].tags['BPS']) < 254000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 384k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to ac3 384k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].tags['BPS']) > 254000)
                                && (parseInt(file.ffProbeData.streams[i].tags['BPS']) < 319000)) {
                                ffmpegCommandInsert += `-b:a:${audioI} 448k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to ac3 448k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].tags['BPS'])) > 319000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 640k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to ac3 640k \n`
                                convert = true
                            }
                        }
                        //EAC3
                        if (file.ffProbeData.streams[i].codec_name === "eac3") {
                            if (parseInt(file.ffProbeData.streams[i].bit_rate) < 319000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 384k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to ac3 384k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].bit_rate) > 319000)
                                && (parseInt(file.ffProbeData.streams[i].bit_rate) < 447999)) {
                                ffmpegCommandInsert += `-b:a:${audioI} 448k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to ac3 448k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 640k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to ac3 640k \n`
                                convert = true
                            }
                        }
                        //DTS
                        if (file.ffProbeData.streams[i].codec_name === "dts") {
                            if (parseInt(file.ffProbeData.streams[i].tags.BPS) < 1535000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 448k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags.BPS)) / 1000}k to ac3 448k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 640k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags.BPS)) / 1000}k to ac3 640k \n`
                                convert = true
                            }
                        }

                    }
                }
            }
        } catch (err) { }
        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
            audioI += 1;
        }
    }

    if (convert === true) {
        response.processFile = true;
        response.preset = `, -map 0 -c:v copy -c:a copy ${ffmpegCommandInsert} -c:s copy -max_muxing_queue_size 9999`;
        response.container = `.${file.container}`;
        response.reQueueAfter = true;
    } else {
        response.processFile = false;
        response.infoLog += "File doesn't contain track to convert.\n";
        response.infoLog += `-------------------------- \n`;
    }
    return response;
}
module.exports.details = details;
module.exports.plugin = plugin;