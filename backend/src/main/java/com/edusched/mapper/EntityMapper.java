package com.edusched.mapper;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class EntityMapper {

    private final ModelMapper modelMapper;

    public <D, T> D map(T entity, Class<D> dtoClass) {
        return modelMapper.map(entity, dtoClass);
    }

    public <D, T> List<D> mapList(List<T> entities, Class<D> dtoClass) {
        return entities.stream()
                .map(entity -> map(entity, dtoClass))
                .collect(Collectors.toList());
    }

    public <D, T> void update(D dto, T entity) {
        modelMapper.map(dto, entity);
    }
}
