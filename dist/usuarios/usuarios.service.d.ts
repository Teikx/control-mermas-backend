import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
export declare class UsuariosService {
    private readonly userRepository;
    constructor(userRepository: Repository<User>);
    create(createUsuarioDto: CreateUsuarioDto): Promise<User>;
    findAll(): Promise<User[]>;
    findOne(id: number): Promise<User>;
    update(id: number, updateUsuarioDto: UpdateUsuarioDto): Promise<User>;
    remove(id: number): Promise<void>;
}
